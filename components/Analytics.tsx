import React, { useState, useEffect, useMemo } from 'react';
import { PriceRecord } from '../types';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { getVegetableList } from '../services/storageService';
import { 
  Sparkles, LayoutGrid, FolderOpen, ArrowUpDown, 
  Calendar, ChevronDown, ChevronUp 
} from 'lucide-react';

interface Props {
  records: PriceRecord[];
}

type ViewMode = 'visual' | 'folder';
type SortOption = 'date_newest' | 'date_oldest' | 'price_high' | 'price_low';
type VisualType = 'daily' | 'monthly';

export default function Analytics({ records }: Props) {
  const [vegetableList, setVegetableList] = useState<string[]>([]);
  const [selectedVeg, setSelectedVeg] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('visual');
  const [visualType, setVisualType] = useState<VisualType>('daily');
  const [sortOption, setSortOption] = useState<SortOption>('date_newest');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [showSortMenu, setShowSortMenu] = useState(false);

  useEffect(() => {
    const list = getVegetableList();
    setVegetableList(list);
    if (list.length > 0 && (!selectedVeg || !list.includes(selectedVeg))) {
         setSelectedVeg(list[0]);
    }
  }, [records, selectedVeg]);

  const filteredRecords = useMemo(() => {
    if (!selectedVeg) return [];
    return records.filter(r => r.vegetable === selectedVeg);
  }, [records, selectedVeg]);

  const chartData = useMemo(() => {
    return [...filteredRecords]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(r => ({
        date: new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        price: r.price,
        fullDate: r.date
      }));
  }, [filteredRecords]);

  const monthlyData = useMemo(() => {
    const groups: { [key: string]: { total: number; count: number; label: string, dateObj: Date } } = {};
    filteredRecords.forEach(r => {
      const d = new Date(r.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!groups[key]) groups[key] = { total: 0, count: 0, label: d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }), dateObj: d };
      groups[key].total += r.price;
      groups[key].count += 1;
    });
    const data = Object.values(groups).map(g => ({ name: g.label, avgPrice: parseFloat((g.total / g.count).toFixed(1)), dateObj: g.dateObj }));
    data.sort((a, b) => {
        if (sortOption === 'price_high') return b.avgPrice - a.avgPrice;
        if (sortOption === 'price_low') return a.avgPrice - b.avgPrice;
        return b.dateObj.getTime() - a.dateObj.getTime();
    });
    return data;
  }, [filteredRecords, sortOption]);

  const folderData = useMemo(() => {
    const groups: { [key: string]: PriceRecord[] } = {};
    filteredRecords.forEach(r => {
        const key = new Date(r.date).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
        if (!groups[key]) groups[key] = [];
        groups[key].push(r);
    });
    let folders = Object.keys(groups).map(key => {
        const recs = groups[key];
        const avgVal = recs.reduce((acc, r) => acc + r.price, 0) / recs.length;
        recs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return { title: key, records: recs, avgVal, avg: avgVal.toFixed(0), dateObj: new Date(recs[0].date) };
    });
    folders.sort((a, b) => {
        if (sortOption === 'price_high') return b.avgVal - a.avgVal;
        if (sortOption === 'price_low') return a.avgVal - b.avgVal;
        return b.dateObj.getTime() - a.dateObj.getTime();
    });
    return folders;
  }, [filteredRecords, sortOption]);

  const toggleFolder = (title: string) => {
    const newSet = new Set(expandedFolders);
    if (newSet.has(title)) newSet.delete(title); else newSet.add(title);
    setExpandedFolders(newSet);
  };

  useEffect(() => {
    if (sortOption === 'price_high' || sortOption === 'price_low') setVisualType('monthly');
  }, [sortOption]);

  const avgPrice = chartData.length > 0 ? (chartData.reduce((acc, c) => acc + c.price, 0) / chartData.length).toFixed(0) : 0;
  const maxPrice = chartData.length > 0 ? Math.max(...chartData.map(d => d.price)) : 0;
  const minPrice = chartData.length > 0 ? Math.min(...chartData.map(d => d.price)) : 0;

  return (
    <div className="pb-24 animate-fade-in space-y-4">
      {/* Filters Sticky Header */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 sticky top-14 z-20 space-y-3">
        <div className="relative">
            <select value={selectedVeg} onChange={(e) => setSelectedVeg(e.target.value)} className="w-full h-11 pl-4 pr-10 bg-slate-50 border border-slate-200 rounded-xl font-bold text-gray-800 appearance-none focus:ring-2 focus:ring-kisan-500 outline-none">
                {vegetableList.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <ChevronDown className="w-4 h-4 text-gray-400 absolute right-4 top-3.5 pointer-events-none" />
        </div>

        <div className="flex gap-2 h-10">
            <div className="flex-1 bg-slate-100 p-1 rounded-xl flex gap-1">
                <button onClick={() => setViewMode('visual')} className={`flex-1 rounded-lg text-[10px] font-bold uppercase transition-all ${viewMode === 'visual' ? 'bg-white shadow-sm text-kisan-700' : 'text-gray-400'}`}>Visual</button>
                <button onClick={() => setViewMode('folder')} className={`flex-1 rounded-lg text-[10px] font-bold uppercase transition-all ${viewMode === 'folder' ? 'bg-white shadow-sm text-kisan-700' : 'text-gray-400'}`}>Records</button>
            </div>
            <button onClick={() => setShowSortMenu(!showSortMenu)} className="w-10 bg-slate-100 rounded-xl flex items-center justify-center text-gray-500"><ArrowUpDown className="w-4 h-4" /></button>
            {showSortMenu && (
                <div className="absolute right-4 top-full mt-2 w-48 bg-white rounded-xl shadow-2xl border border-slate-100 z-30 overflow-hidden">
                    {[{id:'date_newest',l:'Newest First'},{id:'date_oldest',l:'Oldest First'},{id:'price_high',l:'Price: High→Low'},{id:'price_low',l:'Price: Low→High'}].map(o=>(
                        <button key={o.id} onClick={()=>{setSortOption(o.id as SortOption);setShowSortMenu(false)}} className={`w-full text-left px-4 py-3 text-xs font-bold ${sortOption===o.id?'text-kisan-600 bg-green-50':'text-gray-600'}`}>{o.l}</button>
                    ))}
                </div>
            )}
        </div>
      </div>
      
      {chartData.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-100 mx-2">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No data for {selectedVeg}</p>
        </div>
      ) : (
        <div className="space-y-4 px-1">
           {viewMode === 'visual' ? (
             <>
                <div className="grid grid-cols-3 gap-3">
                    {[{l:'AVG',v:`₹${avgPrice}`,c:'text-gray-800'},{l:'HIGH',v:`₹${maxPrice}`,c:'text-red-600'},{l:'LOW',v:`₹${minPrice}`,c:'text-green-600'}].map(s=>(
                        <div key={s.l} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                            <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{s.l}</span>
                            <div className={`text-lg font-bold ${s.c}`}>{s.v}</div>
                        </div>
                    ))}
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 min-h-[350px]">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-gray-800 text-xs flex items-center gap-2 uppercase tracking-wide"><Sparkles className="w-4 h-4 text-kisan-500" /> Trends</h3>
                        <div className="bg-slate-100 p-0.5 rounded-lg flex text-[9px] font-bold">
                            <button onClick={()=>setVisualType('daily')} className={`px-2 py-1 rounded-md transition-all ${visualType==='daily'?'bg-white shadow-sm text-kisan-700':'text-gray-400'}`}>DAILY</button>
                            <button onClick={()=>setVisualType('monthly')} className={`px-2 py-1 rounded-md transition-all ${visualType==='monthly'?'bg-white shadow-sm text-kisan-700':'text-gray-400'}`}>MONTHLY</button>
                        </div>
                    </div>
                    <div className="h-60 w-full text-[10px] font-bold">
                        <ResponsiveContainer width="100%" height="100%">
                            {visualType==='daily'?(
                                <LineChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                    <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} dy={10} />
                                    <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} tickFormatter={v=>`₹${v}`} />
                                    <Tooltip contentStyle={{borderRadius:'12px',border:'none',boxShadow:'0 4px 12px rgba(0,0,0,0.1)'}} />
                                    <Line type="monotone" dataKey="price" stroke="#16a34a" strokeWidth={3} dot={{r:3}} />
                                </LineChart>
                            ):(
                                <BarChart data={monthlyData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                    <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} dy={10} />
                                    <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} tickFormatter={v=>`₹${v}`} />
                                    <Tooltip contentStyle={{borderRadius:'12px',border:'none',boxShadow:'0 4px 12px rgba(0,0,0,0.1)'}} />
                                    <Bar dataKey="avgPrice" radius={[4,4,0,0]}>
                                        {monthlyData.map((e,i)=><Cell key={`cell-${i}`} fill={i%2===0?'#22c55e':'#16a34a'} />)}
                                    </Bar>
                                </BarChart>
                            )}
                        </ResponsiveContainer>
                    </div>
                </div>
             </>
           ) : (
             <div className="space-y-3">
                {folderData.map(f => (
                    <div key={f.title} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div onClick={()=>toggleFolder(f.title)} className="p-4 flex items-center justify-between cursor-pointer">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${expandedFolders.has(f.title)?'bg-kisan-100 text-kisan-700':'bg-slate-50 text-gray-400'}`}><Calendar className="w-5 h-5" /></div>
                                <div>
                                    <h4 className="font-bold text-gray-800 text-sm">{f.title}</h4>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{f.records.length} Entries • AVG ₹{f.avg}</p>
                                </div>
                            </div>
                            <ChevronDown className={`w-4 h-4 text-gray-300 transition-transform ${expandedFolders.has(f.title)?'rotate-180':''}`} />
                        </div>
                        {expandedFolders.has(f.title) && (
                            <div className="border-t border-slate-50 bg-slate-50/30">
                                {f.records.map(r=>(
                                    <div key={r.id} className="p-3 px-6 flex items-center justify-between border-b border-slate-100 last:border-none">
                                        <div className="text-[11px] font-bold text-gray-600">{new Date(r.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})} • {r.market||'Local'}</div>
                                        <div className="text-sm font-bold text-kisan-700">₹{r.price}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
             </div>
           )}
        </div>
      )}
    </div>
  );
}