import React, { useState, useEffect, Suspense, lazy } from 'react';
import { ViewState, PriceRecord } from './types';
import { saveRecord, getRecords, deleteRecord, updateRecord, initializeSync } from './services/storageService';
import Dashboard from './components/Dashboard';
import { LayoutDashboard, PlusCircle, BarChart3, List, Cloud, CloudOff, RefreshCw, Menu, ArrowLeft, Loader2 } from 'lucide-react';

// Lazy load secondary components
const AddPriceForm = lazy(() => import('./components/AddPriceForm'));
const Analytics = lazy(() => import('./components/Analytics'));
const PriceHistory = lazy(() => import('./components/PriceHistory'));
const MoreMenu = lazy(() => import('./components/MoreMenu'));
const WeatherView = lazy(() => import('./components/WeatherView'));
const CommunityChat = lazy(() => import('./components/CommunityChat'));

// Optimized Skeleton View for better CLS
const ViewLoader = () => (
  <div className="w-full space-y-4 animate-fade-in">
    <div className="h-48 w-full bg-slate-200 rounded-3xl skeleton"></div>
    <div className="h-10 w-3/4 bg-slate-100 rounded-lg skeleton"></div>
    <div className="grid grid-cols-2 gap-4">
      <div className="h-32 bg-slate-100 rounded-2xl skeleton"></div>
      <div className="h-32 bg-slate-100 rounded-2xl skeleton"></div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [records, setRecords] = useState<PriceRecord[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    setRecords(getRecords());
    initializeSync((updatedRecords) => {
        setRecords(updatedRecords);
    });

    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    return () => {
        window.removeEventListener('online', handleStatusChange);
        window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  const handleAction = (fn: (arg: any) => PriceRecord[], arg: any) => {
    setIsSyncing(true);
    const updated = fn(arg);
    setRecords(updated);
    setTimeout(() => setIsSyncing(false), 800);
  };

  const renderContent = () => {
    return (
      <Suspense fallback={<ViewLoader />}>
        {(() => {
          switch (currentView) {
            case 'dashboard':
              return <Dashboard records={records} onViewHistory={() => setCurrentView('history')} onViewAnalytics={() => setCurrentView('analytics')} />;
            case 'add':
              return <AddPriceForm onSave={(r) => handleAction(saveRecord, r)} />;
            case 'analytics':
              return <Analytics records={records} />;
            case 'history':
              return <PriceHistory records={records} onDelete={(id) => handleAction(deleteRecord, id)} onUpdate={(r) => handleAction(updateRecord, r)} />;
            case 'more':
              return <MoreMenu onNavigate={setCurrentView} />;
            case 'weather':
              return <WeatherView />;
            case 'chat':
              return <CommunityChat />;
            default:
              return <Dashboard records={records} onViewHistory={() => setCurrentView('history')} onViewAnalytics={() => setCurrentView('analytics')} />;
          }
        })()}
      </Suspense>
    );
  };

  const isSubPage = ['weather', 'chat'].includes(currentView);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 relative">
      <header className="bg-white shadow-sm sticky top-0 z-40 px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
            {isSubPage ? (
                <button onClick={() => setCurrentView('more')} className="p-1 -ml-2 rounded-full hover:bg-gray-100 text-gray-600 transition-colors" aria-label="Back">
                    <ArrowLeft className="w-6 h-6" />
                </button>
            ) : (
                <div className="w-8 h-8 bg-kisan-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-sm">K</div>
            )}
            <span className="font-hind font-bold text-xl text-kisan-800 tracking-tight leading-none">
                {currentView === 'weather' ? 'Mandi Mausam' : currentView === 'chat' ? 'Kisan Charcha' : 'KisanTracker'}
            </span>
        </div>
        
        <div className="flex items-center">
            {!isOnline ? (
                <div className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-md border border-gray-200 flex items-center gap-1">
                    <CloudOff className="w-3 h-3" /> Offline
                </div>
            ) : isSyncing ? (
                <div className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md border border-blue-100 flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Sync
                </div>
            ) : (
                <div className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md border border-green-100 flex items-center gap-1">
                    <Cloud className="w-3 h-3" /> Online
                </div>
            )}
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 md:p-6 min-h-[calc(100vh-140px)]">
        {renderContent()}
      </main>

      <nav className={`fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40 pb-safe ${currentView === 'chat' ? 'hidden' : 'block'}`}>
        <div className="flex justify-around items-center max-w-md mx-auto h-16">
          {[
            { id: 'dashboard', label: 'Home', icon: <LayoutDashboard className="w-6 h-6" /> },
            { id: 'analytics', label: 'Analysis', icon: <BarChart3 className="w-6 h-6" /> },
            { id: 'add', label: 'Add', icon: <PlusCircle className="w-8 h-8" />, special: true },
            { id: 'history', label: 'History', icon: <List className="w-6 h-6" /> },
            { id: 'more', label: 'More', icon: <Menu className="w-6 h-6" /> }
          ].map((tab) => (
            tab.special ? (
              <div key={tab.id} className="relative -top-4 flex flex-col items-center">
                <button onClick={() => setCurrentView('add')} className="w-14 h-14 bg-kisan-600 text-white rounded-full shadow-xl flex items-center justify-center border-4 border-slate-50 active:scale-95 transition-transform" aria-label="Add Price">
                  <PlusCircle className="w-8 h-8" />
                </button>
              </div>
            ) : (
              <button 
                key={tab.id}
                onClick={() => setCurrentView(tab.id as ViewState)}
                className={`flex flex-col items-center justify-center w-full transition-all ${
                  (tab.id === 'more' ? ['more', 'weather', 'chat'].includes(currentView) : currentView === tab.id) 
                  ? 'text-kisan-600' : 'text-gray-400'
                }`}
              >
                {tab.icon}
                <span className="text-[10px] font-bold mt-0.5 uppercase tracking-tighter">{tab.label}</span>
              </button>
            )
          ))}
        </div>
      </nav>
    </div>
  );
};

export default App;