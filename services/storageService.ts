import { PriceRecord, POPULAR_VEGETABLES } from '../types';
import { db } from './firebaseConfig';
import { ref, set, remove, onValue } from "firebase/database";

const STORAGE_KEY = 'kisan_app_data_v1';
const VEG_LIST_KEY = 'kisan_veg_list_v1';
const DELETED_IDS_KEY = 'kisan_deleted_ids';
// SHARED PATH: All users read/write to this same node
const SHARED_DB_PATH = 'shared_mandi_rates';

// --- Helper Functions for Deletion Queue ---
const getDeletedIds = (): string[] => {
    const data = localStorage.getItem(DELETED_IDS_KEY);
    return data ? JSON.parse(data) : [];
};

const addDeletedId = (id: string) => {
    const ids = getDeletedIds();
    if(!ids.includes(id)) {
        ids.push(id);
        localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(ids));
    }
};

const clearDeletedId = (id: string) => {
    const ids = getDeletedIds().filter(d => d !== id);
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(ids));
};

// --- Sync Logic ---

export const syncPendingRecords = async () => {
    if (!navigator.onLine) return;
    
    const records = getRecords();
    const pending = records.filter(r => !r.synced);
    const deletedIds = getDeletedIds();

    // 1. Sync New/Updated Records
    for (const record of pending) {
        try {
            // Save to shared global path
            const recordRef = ref(db, `${SHARED_DB_PATH}/${record.id}`);
            // We set synced=true in Firebase so if we pull it back we know it's good
            const dataToUpload = { ...record, synced: true };
            await set(recordRef, dataToUpload);
            
            // Mark as synced locally
            record.synced = true;
        } catch (e) {
            console.error("Sync failed for record", record.id, e);
        }
    }
    // Update local storage with new synced statuses
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));

    // 2. Sync Deletions
    for (const id of deletedIds) {
        try {
             // Remove from shared global path
             const recordRef = ref(db, `${SHARED_DB_PATH}/${id}`);
             await remove(recordRef);
             clearDeletedId(id);
        } catch(e) {
            console.error("Sync failed for deletion", id, e);
        }
    }
};

// --- Main Storage Functions ---

export const getRecords = (): PriceRecord[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error("Error parsing data", e);
    return [];
  }
};

export const saveRecord = (record: PriceRecord): PriceRecord[] => {
  const existing = getRecords();
  const recordWithSync = { ...record, synced: false };
  const updated = [recordWithSync, ...existing];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  
  // Trigger sync
  syncPendingRecords();
  
  return updated;
};

export const updateRecord = (updatedRecord: PriceRecord): PriceRecord[] => {
  const existing = getRecords();
  const index = existing.findIndex(r => r.id === updatedRecord.id);
  if (index !== -1) {
    // Mark as unsynced so it gets pushed
    existing[index] = { ...updatedRecord, synced: false };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    
    // Trigger sync
    syncPendingRecords();
    return existing;
  }
  return existing;
};

export const deleteRecord = (id: string): PriceRecord[] => {
  const existing = getRecords();
  const updated = existing.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  
  // Queue for remote deletion
  addDeletedId(id);
  // Trigger sync
  syncPendingRecords();
  
  return updated;
};

export const clearAllData = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(DELETED_IDS_KEY);
};

// --- Initialization & Listeners ---

export const initializeSync = (onDataUpdated: (records: PriceRecord[]) => void) => {
    
    // 1. Listen for network recovery
    window.addEventListener('online', () => {
        console.log("Online: Syncing pending records...");
        syncPendingRecords();
    });
    
    // Initial sync attempt
    syncPendingRecords();

    // 2. Realtime Listener for Shared Global Data
    const recordsRef = ref(db, SHARED_DB_PATH);
    onValue(recordsRef, (snapshot) => {
        const val = snapshot.val();
        
        // If server is empty
        if (!val) { 
            // If the shared DB is empty, we must ensure we don't hold onto old "synced" records 
            // that were deleted by others. We only keep our unsynced (draft) work.
            const currentLocal = getRecords();
            const keptRecords = currentLocal.filter(r => !r.synced);
            
            if (currentLocal.length !== keptRecords.length) {
                 localStorage.setItem(STORAGE_KEY, JSON.stringify(keptRecords));
                 onDataUpdated(keptRecords);
            }
            return; 
        }

        const serverRecords: PriceRecord[] = Object.values(val);
        const localRecords = getRecords();
        const localMap = new Map(localRecords.map(r => [r.id, r]));

        let hasChanges = false;

        // MERGE: Server -> Local
        serverRecords.forEach(serverRecord => {
            const localRecord = localMap.get(serverRecord.id);
            
            // Conflict Resolution for Shared DB:
            // 1. New from server -> ADD it.
            // 2. Local exists and is synced -> UPDATE from server (Server is truth).
            // 3. Local exists and is NOT synced -> KEEP local (User is editing, hasn't pushed yet).
            
            if (!localRecord) {
                // New from server
                localMap.set(serverRecord.id, { ...serverRecord, synced: true });
                hasChanges = true;
            } else if (localRecord.synced) {
                // Local is clean, check if server has updates
                const cleanLocal = JSON.stringify(localRecord);
                const cleanServer = JSON.stringify({ ...serverRecord, synced: true });
                
                if (cleanLocal !== cleanServer) {
                    localMap.set(serverRecord.id, { ...serverRecord, synced: true });
                    hasChanges = true;
                }
            }
        });

        // MERGE: Deletions from Server
        const serverIds = new Set(serverRecords.map(r => r.id));
        for (const [id, record] of localMap) {
            // If it was synced (known to server) but is missing from server snapshot, 
            // it was deleted by someone else. Remove locally.
            if (record.synced && !serverIds.has(id)) {
                localMap.delete(id);
                hasChanges = true;
            }
        }

        if (hasChanges) {
            const merged = Array.from(localMap.values());
            // Optional: Sort by date
            merged.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            onDataUpdated(merged);
        }
    });
};

// --- Vegetable List Management ---

export const getVegetableList = (): string[] => {
    // 1. Get manually saved list
    const stored = localStorage.getItem(VEG_LIST_KEY);
    let list: string[] = [];
    if (stored) {
        try {
            list = JSON.parse(stored);
        } catch(e) {
            console.error("Error parsing veg list", e);
        }
    }

    // 2. Get vegetables from existing records (covers synced data)
    const records = getRecords();
    const recordVegs = records.map(r => r.vegetable);

    // 3. Combine Unique
    const combined = Array.from(new Set([...POPULAR_VEGETABLES, ...list, ...recordVegs]));
    return combined.sort(); 
};

export const saveVegetableList = (list: string[]) => {
    localStorage.setItem(VEG_LIST_KEY, JSON.stringify(list));
};

export const addVegetable = (name: string): string[] => {
    const list = getVegetableList();
    const normalized = name.trim();
    if (!normalized) return list;
    
    // Check case-insensitive
    const exists = list.some(v => v.toLowerCase() === normalized.toLowerCase());
    
    if (!exists) {
        const updated = [...list, normalized].sort();
        saveVegetableList(updated);
        return updated;
    }
    return list;
};