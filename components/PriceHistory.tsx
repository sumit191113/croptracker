import React, { useState } from 'react';
import { PriceRecord } from '../types';
import { Trash2, Edit2, X, Check, Calendar, IndianRupee, Lock, AlertTriangle, ShieldCheck } from 'lucide-react';

interface Props {
  records: PriceRecord[];
  onDelete: (id: string) => void;
  onUpdate: (record: PriceRecord) => void;
}

const SECRET_PASS = "191113";

const PriceHistory: React.FC<Props> = ({ records, onDelete, onUpdate }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Auth State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authAction, setAuthAction] = useState<'edit' | 'delete' | null>(null);
  const [targetRecord, setTargetRecord] = useState<PriceRecord | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Edit Form State
  const [editPrice, setEditPrice] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editMarket, setEditMarket] = useState('');
  const [editVegName, setEditVegName] = useState(''); // Read-only mostly, but needed for display

  // --- Auth Handlers ---

  const initiateAction = (action: 'edit' | 'delete', record: PriceRecord) => {
    setAuthAction(action);
    setTargetRecord(record);
    setShowAuthModal(true);
    setPasswordInput('');
    setAuthError('');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === SECRET_PASS) {
      // Password Correct
      if (authAction === 'edit' && targetRecord) {
         startEditing(targetRecord);
      } else if (authAction === 'delete' && targetRecord) {
         onDelete(targetRecord.id);
      }
      closeAuthModal();
    } else {
      setAuthError('Incorrect password. Access denied.');
    }
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
    setAuthAction(null);
    setTargetRecord(null);
    setPasswordInput('');
    setAuthError('');
  };

  // --- Editing Handlers ---

  const startEditing = (record: PriceRecord) => {
    setEditingId(record.id);
    setEditPrice(record.price.toString());
    setEditDate(record.date);
    setEditMarket(record.market || '');
    setEditVegName(record.vegetable);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditPrice('');
    setEditDate('');
    setEditMarket('');
  };

  const saveEdit = () => {
    if (!editingId || !editPrice || !editDate) return;
    
    // Find original record to preserve other fields like timestamp if needed
    const original = records.find(r => r.id === editingId);
    if(!original) return;

    const updatedRecord: PriceRecord = {
        ...original,
        price: parseFloat(editPrice),
        date: editDate,
        market: editMarket,
    };

    onUpdate(updatedRecord);
    setEditingId(null);
  };

  if (records.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <p>No History Found</p>
        </div>
    );
  }

  return (
    <div className="space-y-4 pb-24 animate-fade-in relative">
      <h2 className="text-lg font-bold text-gray-800 px-2">All Entries ({records.length})</h2>
      
      {/* List of Records */}
      {records.map((record) => (
        <div key={record.id} className={`bg-white p-4 rounded-xl shadow-sm border ${editingId === record.id ? 'border-kisan-500 ring-2 ring-kisan-100' : 'border-gray-100'} transition-all`}>
            
            {editingId === record.id ? (
                // EDIT MODE FORM
                <div className="space-y-3">
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-gray-800">{editVegName}</span>
                        <span className="text-xs text-kisan-600 bg-kisan-50 px-2 py-1 rounded">Editing</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="relative">
                            <div className="absolute left-2 top-2.5 text-gray-400">
                                <IndianRupee className="w-4 h-4" />
                            </div>
                            <input 
                                type="number" 
                                value={editPrice} 
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="w-full pl-8 p-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-bold"
                            />
                        </div>
                         <div className="relative">
                            <input 
                                type="date" 
                                value={editDate} 
                                onChange={(e) => setEditDate(e.target.value)}
                                className="w-full p-2 bg-gray-50 border border-gray-300 rounded-lg text-sm"
                            />
                        </div>
                    </div>
                    
                    <input 
                        type="text" 
                        value={editMarket} 
                        onChange={(e) => setEditMarket(e.target.value)}
                        placeholder="Market Name"
                        className="w-full p-2 bg-gray-50 border border-gray-300 rounded-lg text-sm"
                    />

                    <div className="flex gap-2 mt-2 pt-2 border-t border-gray-100">
                        <button 
                            onClick={saveEdit}
                            className="flex-1 bg-kisan-600 text-white py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1"
                        >
                            <Check className="w-4 h-4" /> Save
                        </button>
                        <button 
                            onClick={cancelEditing}
                            className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1"
                        >
                            <X className="w-4 h-4" /> Cancel
                        </button>
                    </div>
                </div>
            ) : (
                // VIEW MODE CARD
                <div className="flex justify-between items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-800">{record.vegetable}</span>
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{new Date(record.date).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}</span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{record.market || 'Local Mandi'}</p>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-kisan-700 mr-2">₹{record.price}</span>
                        
                        <button 
                            onClick={() => initiateAction('edit', record)}
                            className="p-2 bg-gray-50 text-gray-400 rounded-lg hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                            <Edit2 className="w-4 h-4" />
                        </button>

                        <button 
                            onClick={() => initiateAction('delete', record)}
                            className="p-2 bg-gray-50 text-gray-400 rounded-lg hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
      ))}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeAuthModal}></div>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm relative z-10 p-6 animate-fade-in">
                
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2 text-gray-800">
                        <ShieldCheck className="w-6 h-6 text-kisan-600" />
                        <h3 className="text-xl font-bold">Security Check</h3>
                    </div>
                    <button onClick={closeAuthModal} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="mb-6">
                    <p className="text-gray-600 text-sm mb-4">
                        To {authAction === 'delete' ? 'delete' : 'edit'} this record for <b>{targetRecord?.vegetable}</b>, please enter the shared community password.
                    </p>
                    
                    {authAction === 'delete' && (
                        <div className="bg-red-50 border border-red-100 rounded-lg p-3 flex gap-3 items-start mb-4">
                            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                            <p className="text-xs text-red-700 font-medium leading-relaxed">
                                Warning: This will permanently delete this record for all users. This action cannot be undone.
                            </p>
                        </div>
                    )}
                </div>

                <form onSubmit={handleAuthSubmit}>
                    <div className="relative mb-4">
                        <div className="absolute left-3 top-3.5 text-gray-400">
                            <Lock className="w-5 h-5" />
                        </div>
                        <input 
                            type="password"
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                            placeholder="Enter Secret Password"
                            className="w-full pl-10 p-3 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-kisan-500 outline-none font-bold text-gray-800 tracking-widest"
                            autoFocus
                            required
                        />
                    </div>
                    
                    {authError && (
                        <p className="text-red-500 text-xs font-bold mb-4 bg-red-50 p-2 rounded-lg text-center animate-pulse">
                            {authError}
                        </p>
                    )}

                    <div className="flex gap-3">
                        <button 
                            type="button"
                            onClick={closeAuthModal}
                            className="flex-1 py-3 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            className={`flex-1 py-3 rounded-xl font-bold text-white shadow-md transition-transform active:scale-95 ${authAction === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-kisan-600 hover:bg-kisan-700'}`}
                        >
                            {authAction === 'delete' ? 'Confirm Delete' : 'Verify & Edit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default PriceHistory;