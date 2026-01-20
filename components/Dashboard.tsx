import React from 'react';
import { PriceRecord } from '../types';
import { TrendingUp, History, Calendar, ArrowRight, Sprout, Leaf, Info } from 'lucide-react';

interface Props {
  records: PriceRecord[];
  onViewHistory: () => void;
  onViewAnalytics: () => void;
}

const Dashboard: React.FC<Props> = ({ records, onViewHistory, onViewAnalytics }) => {
  const recentRecords = [...records]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 2);
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todayCount = records.filter(r => r.date === todayStr).length;

  const getVegetableColor = (name: string) => {
    const colors = ['bg-orange-100 text-orange-700', 'bg-red-100 text-red-700', 'bg-green-100 text-green-700', 'bg-purple-100 text-purple-700'];
    const index = name.length % colors.length;
    return colors[index];
  };

  return (
    <main className="space-y-6 pb-20 animate-fade-in">
      {/* Semantic SEO Introduction */}
      <section className="bg-white p-4 rounded-2xl border border-kisan-100 shadow-sm mb-2">
        <h1 className="text-xl font-bold text-kisan-700 flex items-center gap-2">
          <Sprout className="w-5 h-5" /> CropTracker Dashboard
        </h1>
        <p className="text-xs text-gray-600 mt-1 leading-relaxed">
          Welcome to the ultimate <strong>crop tracking app for farmers</strong>. Manage your agriculture records, check live <strong>Mandi rates</strong>, and optimize your <strong>agriculture management</strong> with ease.
        </p>
      </section>

      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-kisan-800 to-kisan-600 rounded-3xl shadow-xl p-6 text-white min-h-[190px]">
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>
        <div className="relative z-10">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-3xl font-bold font-hind leading-tight">Namaste! 🙏</h2>
                    <p className="text-kisan-100 mt-1 font-medium text-sm">Your Mandi Update</p>
                </div>
                <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border border-white/20 uppercase tracking-wider">
                    <Calendar className="w-3 h-3" />
                    {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="bg-kisan-900/30 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                    <span className="text-3xl font-bold block leading-none">{todayCount}</span>
                    <span className="text-[10px] text-kisan-100 uppercase tracking-widest font-bold opacity-80 mt-1 block">Added Today</span>
                </div>
                <div className="bg-kisan-900/30 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                    <span className="text-3xl font-bold block leading-none">{records.length}</span>
                    <span className="text-[10px] text-kisan-100 uppercase tracking-widest font-bold opacity-80 mt-1 block">Total History</span>
                </div>
            </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <section className="min-h-[180px]">
        <div className="flex justify-between items-center px-1 mb-3">
            <h2 className="text-sm font-bold text-gray-800 flex items-center gap-2 uppercase tracking-wide">
                <Leaf className="w-4 h-4 text-kisan-600" /> Recent Rates
            </h2>
            {records.length > 0 && (
                <button onClick={onViewHistory} className="text-[11px] font-bold text-kisan-600 flex items-center gap-1">
                    VIEW ALL <ArrowRight className="w-3 h-3" />
                </button>
            )}
        </div>

        {records.length === 0 ? (
            <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-8 text-center">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sprout className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-gray-800 uppercase">No Rates Yet</h3>
                <p className="text-gray-500 text-[11px] mt-1 font-medium">Tap the + button to add a price record.</p>
            </div>
        ) : (
            <div className="space-y-3">
                {recentRecords.map((record) => (
                    <div key={record.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-4 overflow-hidden">
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold shrink-0 ${getVegetableColor(record.vegetable)}`}>
                                {record.vegetable.charAt(0)}
                            </div>
                            <div className="overflow-hidden">
                                <h3 className="font-bold text-gray-800 text-sm truncate">{record.vegetable}</h3>
                                <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                                    <span>{new Date(record.date).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}</span>
                                    <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                                    <span className="truncate">{record.market || 'Local Mandi'}</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right shrink-0 ml-2">
                             <div className="text-lg font-bold text-gray-900 leading-none">₹{record.price}</div>
                             <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Per Kg</div>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </section>

      {/* Action Grid */}
      <nav className="grid grid-cols-2 gap-4">
         <button onClick={onViewHistory} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm active:scale-95 transition-all text-left">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-3">
                <History className="w-5 h-5" />
            </div>
            <span className="block font-bold text-gray-800 text-sm uppercase tracking-tighter">History</span>
            <span className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">Past Mandi Rates</span>
         </button>

         <button onClick={onViewAnalytics} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm active:scale-95 transition-all text-left">
            <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-3">
                <TrendingUp className="w-5 h-5" />
            </div>
            <span className="block font-bold text-gray-800 text-sm uppercase tracking-tighter">Analysis</span>
            <span className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">Price Trends</span>
         </button>
      </nav>

      {/* SEO Footer Text */}
      <footer className="mt-8 p-4 bg-gray-50 rounded-2xl text-[10px] text-gray-500 leading-relaxed text-center">
        <div className="flex justify-center mb-2"><Info className="w-4 h-4 text-gray-300" /></div>
        <p>CropTracker: Your digital partner for agriculture record management. Track <strong>crop tracking</strong> metrics, optimize harvest timing, and stay informed with the best <strong>agriculture record app</strong> for Indian farmers.</p>
      </footer>
    </main>
  );
};

export default Dashboard;