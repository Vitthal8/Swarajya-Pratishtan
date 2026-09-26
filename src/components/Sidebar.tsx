import React from 'react';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, Users, Receipt, FileText, BarChart3, ShieldCheck } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, members, transactions } = useApp();

  const navItems = [
    { id: 'dashboard', label: 'डॅशबोर्ड (Dashboard)', icon: LayoutDashboard },
    { id: 'members', label: 'सदस्य निर्देशिका (Members)', icon: Users, badge: members.length },
    { id: 'ledger', label: 'हिशोब व वर्गणी (Ledger)', icon: Receipt, badge: transactions.length },
    { id: 'receipts', label: 'पावती व पुरावे (Receipts)', icon: FileText },
    { id: 'reports', label: 'अहवाल व एक्सील (Reports)', icon: BarChart3 },
  ];

  return (
    <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-4 flex md:flex-col justify-between shrink-0 shadow-sm overflow-x-auto md:overflow-visible">
      <div className="flex md:flex-col gap-1.5 w-full">
        <div className="hidden md:block px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
          मेनू (Navigation)
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition text-left shrink-0 ${
                isActive
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md shadow-orange-500/20 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span className="whitespace-nowrap">{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="hidden md:block mt-8 p-3.5 bg-amber-50 border border-amber-200/60 rounded-2xl">
        <div className="flex items-center gap-2 text-amber-900 font-bold text-xs mb-1">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          <span>स्वराज्य प्रतिष्ठान सुरक्षा</span>
        </div>
        <p className="text-[11px] text-amber-800 leading-relaxed">
          सर्व नोंदी सुरक्षितपणे आपल्या ब्राउझर व स्थानिक स्टोरेजमध्ये जतन केल्या जातात.
        </p>
      </div>
    </aside>
  );
};
