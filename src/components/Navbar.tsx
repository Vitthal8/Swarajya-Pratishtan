import React from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Plus, FileSpreadsheet, Cloud, Landmark, RefreshCw, User, LogOut, Camera } from 'lucide-react';
import { exportTransactionsToExcel } from '../utils/exportUtils';
import { compressImageToDataUrl } from '../utils/imageUtils';

export const Navbar: React.FC = () => {
  const { 
    settings, 
    setIsSettingsModalOpen, 
    setIsAddTxModalOpen, 
    transactions, 
    totalIncome, 
    currentBalance, 
    isCloudSynced, 
    isSyncing, 
    manualSync,
    currentUser,
    logoutUser,
    updateCurrentUserProfile
  } = useApp();

  const photoInputRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <header className="bg-gradient-to-r from-[#1A237E] via-[#283593] to-[#FF6B00] text-white shadow-lg sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="bg-white/10 p-2.5 rounded-xl backdrop-blur-md border border-white/20 shadow-inner flex items-center justify-center">
            <Landmark className="w-8 h-8 text-[#FFD700]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{settings.mandalName}</h1>
              <span className="bg-amber-400 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full shadow">FY {settings.financialYear}</span>
              <button
                onClick={manualSync}
                disabled={isSyncing}
                className={`inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full font-semibold border transition shadow-sm ${
                  isCloudSynced ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border-emerald-400/30' : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border-amber-400/30'
                }`}
                title="Click to Manual Sync with Cloud"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Syncing...' : (isCloudSynced ? 'Synced (Manual/Auto)' : 'Sync Now')}
              </button>
            </div>
            <p className="text-xs text-slate-200 font-medium">{settings.tagline}</p>
          </div>
        </div>

        {/* Quick Balance & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          <div className="hidden lg:flex items-center gap-4 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-xl border border-white/10 text-sm">
            <div>
              <span className="text-slate-300 text-xs block">Total Collection</span>
              <span className="font-bold text-emerald-300">₹{totalIncome.toLocaleString('en-IN')}</span>
            </div>
            <div className="h-6 w-px bg-white/20"></div>
            <div>
              <span className="text-slate-300 text-xs block">Net Balance</span>
              <span className={`font-bold ${currentBalance >= 0 ? 'text-amber-300' : 'text-rose-300'}`}>
                ₹{currentBalance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* User profile & Logout */}
          {currentUser && (
            <div className="flex items-center gap-2 bg-white/15 px-3 py-1.5 rounded-xl border border-white/20 text-xs">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                capture="user"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (!f) return;
                  try {
                    const photo = await compressImageToDataUrl(f, { maxSize: 512 });
                    await updateCurrentUserProfile({ photo });
                  } catch { /* ignore invalid image */ }
                }}
              />
              <button
                onClick={() => photoInputRef.current?.click()}
                title="प्रोफाइल फोटो बदला (Change profile photo)"
                className="relative w-8 h-8 rounded-full overflow-hidden border border-[#FFD700]/60 bg-slate-100 flex items-center justify-center text-slate-400 shrink-0 hover:brightness-110"
              >
                {currentUser.photo ? (
                  <img src={currentUser.photo} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </button>
              <div className="hidden sm:block text-left leading-tight">
                <span className="font-bold block truncate max-w-[110px]">{currentUser.name}</span>
                <span className="text-[10px] text-orange-200 uppercase font-semibold">{currentUser.role}</span>
              </div>
              <button
                onClick={logoutUser}
                title="लॉगआउट करा (Logout)"
                className="ml-1 p-1 hover:bg-white/20 rounded-lg text-slate-200 hover:text-white transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            onClick={() => exportTransactionsToExcel(transactions)}
            className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition shadow-sm"
            title="Export Ledger to Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>

          <button
            onClick={() => setIsSettingsModalOpen(true)}
            className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition shadow-sm"
            title="Mandal Settings"
          >
            <Settings className="w-4 h-4 text-slate-200" />
          </button>

          <button
            onClick={() => setIsAddTxModalOpen(true)}
            className="flex items-center gap-1.5 bg-[#FF6B00] hover:bg-[#e05e00] text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md transition transform active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Entry</span>
          </button>
        </div>

      </div>
    </header>
  );
};
