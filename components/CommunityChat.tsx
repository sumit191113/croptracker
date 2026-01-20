import React, { useState, useEffect, useRef } from 'react';
import { getStoredUserName, setStoredUserName, sendMessage, subscribeToChat } from '../services/chatService';
import { ChatMessage } from '../types';
import { Send, Users, MessageCircle } from 'lucide-react';

const CommunityChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [userName, setUserName] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  const [isNameModalOpen, setIsNameModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check for stored name
    const stored = getStoredUserName();
    if (stored) {
      setUserName(stored);
    } else {
      setIsNameModalOpen(true);
    }

    // Subscribe to Firebase
    const unsubscribe = subscribeToChat((msgs) => {
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      const name = tempName.trim();
      setStoredUserName(name);
      setUserName(name);
      setIsNameModalOpen(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && userName) {
      const text = inputText.trim();
      setInputText('');
      await sendMessage(text, userName);
    }
  };

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  // Name Modal
  if (isNameModalOpen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-fade-in">
          <div className="flex justify-center mb-4">
             <div className="w-16 h-16 bg-kisan-100 rounded-full flex items-center justify-center text-kisan-600">
                <Users className="w-8 h-8" />
             </div>
          </div>
          <h2 className="text-xl font-bold text-center text-gray-800 mb-2">Join the Community</h2>
          <p className="text-center text-gray-500 mb-6 text-sm">Choose a display name to chat with other farmers.</p>
          
          <form onSubmit={handleNameSubmit}>
            <input 
              type="text" 
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              placeholder="Your Name (e.g. Ramesh Farmer)"
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-xl mb-4 focus:ring-2 focus:ring-kisan-500 font-semibold outline-none"
              autoFocus
              required
              maxLength={20}
            />
            <button 
              type="submit"
              className="w-full bg-kisan-600 text-white py-3 rounded-xl font-bold hover:bg-kisan-700 transition-colors"
            >
              Start Chatting
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-in">
      {/* Header */}
      <div className="bg-white p-4 border-b border-gray-200 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-2">
           <div className="relative">
             <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold">
                <Users className="w-5 h-5" />
             </div>
             <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></span>
           </div>
           <div>
               <h2 className="font-bold text-gray-800 text-sm">Kisan Community</h2>
               <p className="text-xs text-gray-500">{messages.length} messages</p>
           </div>
        </div>
        <div className="text-xs font-semibold text-gray-400 bg-gray-50 px-2 py-1 rounded-full border border-gray-100">
            {userName}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-slate-100 space-y-3">
        {messages.length === 0 ? (
            <div className="text-center py-20 opacity-50">
                <MessageCircle className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-500">No messages yet. Say Hello!</p>
            </div>
        ) : (
            messages.map((msg) => {
                // Identity check based on Name instead of Device ID
                // This satisfies the requirement to show history for existing names
                const isOwn = userName ? msg.sender === userName : false;
                
                return (
                    <div key={msg.id} className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 shadow-sm text-sm ${
                            isOwn 
                            ? 'bg-kisan-600 text-white rounded-tr-none' 
                            : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                        }`}>
                            {!isOwn && (
                                <span className="block text-[10px] font-bold text-kisan-600 mb-0.5">{msg.sender}</span>
                            )}
                            {msg.text}
                        </div>
                        <span className="text-[10px] text-gray-400 mt-1 px-1">{formatTime(msg.timestamp)}</span>
                    </div>
                );
            })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white p-3 border-t border-gray-200">
        <form onSubmit={handleSend} className="flex gap-2 relative">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 p-3 bg-gray-50 border border-gray-300 rounded-full focus:ring-2 focus:ring-kisan-500 focus:border-kisan-500 outline-none pl-4 pr-4"
            />
            <button 
              type="submit" 
              disabled={!inputText.trim()}
              className="bg-kisan-600 text-white p-3 rounded-full hover:bg-kisan-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-transform active:scale-95 flex items-center justify-center w-12 h-12"
            >
                <Send className="w-5 h-5 ml-0.5" />
            </button>
        </form>
      </div>
    </div>
  );
};

export default CommunityChat;