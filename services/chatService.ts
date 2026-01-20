import { db } from './firebaseConfig';
import { ref, push, onValue, off, query, limitToLast } from "firebase/database";
import { ChatMessage } from '../types';

const CHAT_PATH = 'community_chat_messages_v1';
const USER_NAME_KEY = 'kisan_chat_username';
const DEVICE_ID_KEY = 'kisan_device_id';

export const getStoredUserName = (): string | null => {
  return localStorage.getItem(USER_NAME_KEY);
};

export const setStoredUserName = (name: string) => {
  localStorage.setItem(USER_NAME_KEY, name);
};

export const getDeviceId = (): string => {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
};

export const sendMessage = async (text: string, sender: string) => {
  const messagesRef = ref(db, CHAT_PATH);
  const newMessage = {
    sender,
    text,
    timestamp: Date.now(),
    deviceId: getDeviceId()
  };
  await push(messagesRef, newMessage);
};

export const subscribeToChat = (callback: (messages: ChatMessage[]) => void) => {
  const messagesRef = query(ref(db, CHAT_PATH), limitToLast(100));
  
  const listener = onValue(messagesRef, (snapshot) => {
    const val = snapshot.val();
    if (!val) {
      callback([]);
      return;
    }
    
    const loadedMessages: ChatMessage[] = Object.keys(val).map(key => ({
      id: key,
      ...val[key]
    }));
    
    // Sort by timestamp
    loadedMessages.sort((a, b) => a.timestamp - b.timestamp);
    
    callback(loadedMessages);
  });

  // Return unsubscribe function
  return () => off(messagesRef, 'value', listener);
};
