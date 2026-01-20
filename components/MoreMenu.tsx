import React from 'react';
import { ViewState } from '../types';
import { CloudSun, MessageCircle, ChevronRight, Info } from 'lucide-react';

interface Props {
  onNavigate: (view: ViewState) => void;
}

const MoreMenu: React.FC<Props> = ({ onNavigate }) => {
  const menuItems = [
    {
      id: 'weather',
      title: 'Weather Forecast',
      subtitle: 'Rain alerts, 7-day forecast & farming tips',
      icon: <CloudSun className="w-8 h-8 text-blue-500" />,
      color: 'bg-blue-50 border-blue-100',
    },
    {
      id: 'chat',
      title: 'Community Chat',
      subtitle: 'Connect with other farmers near you',
      icon: <MessageCircle className="w-8 h-8 text-green-600" />,
      color: 'bg-green-50 border-green-100',
    },
  ];

  return (
    <div className="pb-24 animate-fade-in px-2">
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white p-6 rounded-2xl shadow-xl mb-6 relative overflow-hidden">
        <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-1">More Features</h2>
            <p className="text-gray-300 text-sm">Tools to help you grow better.</p>
        </div>
        <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
      </div>

      <div className="space-y-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id as ViewState)}
            className={`w-full p-5 rounded-2xl border ${item.color} shadow-sm flex items-center gap-4 hover:shadow-md transition-all active:scale-95 text-left bg-white`}
          >
            <div className={`w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0`}>
              {item.icon}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-800">{item.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{item.subtitle}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        ))}
        
        {/* Placeholder About Section */}
        <div className="mt-8 p-4 bg-gray-50 rounded-xl border border-gray-100 text-center">
            <div className="flex justify-center mb-2 text-gray-400">
                <Info className="w-6 h-6" />
            </div>
            <p className="text-xs text-gray-500 font-medium">Kisan Rate Tracker v1.2</p>
            <p className="text-[10px] text-gray-400 mt-1">Made for Indian Farmers 🇮🇳</p>
        </div>
      </div>
    </div>
  );
};

export default MoreMenu;
