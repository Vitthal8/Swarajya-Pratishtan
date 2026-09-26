import React from 'react';
import { useApp } from '../context/AppContext';
import { BarChart3, FileSpreadsheet, TrendingUp, TrendingDown, PieChart, ShieldCheck } from 'lucide-react';
import { exportTransactionsToExcel, exportMembersToExcel } from '../utils/exportUtils';

export const ReportsView: React.FC = () => {
  const { transactions, members, totalIncome, totalExpense, currentBalance, settings } = useApp();

  // Group by category for income
  const incomeCategories: { [key: string]: number } = {};
  const expenseCategories: { [key: string]: number } = {};

  transactions.forEach(t => {
    if (t.type === 'Income') {
      incomeCategories[t.category] = (incomeCategories[t.category] || 0) + t.amount;
    } else {
      expenseCategories[t.category] = (expenseCategories[t.category] || 0) + t.amount;
    }
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">अहवाल व विश्लेषण (Reports & Analytics)</h2>
          <p className="text-xs text-slate-500 mt-0.5">आर्थिक वर्ष {settings.financialYear} मधील जमा-खर्चाचा सविस्तर ताळेबंद.</p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => exportTransactionsToExcel(transactions)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md transition"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>संपूर्ण लेजर एक्सेल डाऊनलोड</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">एकूण वर्गणी व जमा</span>
          <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">₹ {totalIncome.toLocaleString('en-IN')}</h3>
          <p className="text-xs text-slate-500 mt-1">{transactions.filter(t => t.type === 'Income').length} एकूण नोंदी</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">एकूण खर्च</span>
          <h3 className="text-2xl font-extrabold text-rose-600 mt-1">₹ {totalExpense.toLocaleString('en-IN')}</h3>
          <p className="text-xs text-slate-500 mt-1">{transactions.filter(t => t.type === 'Expense').length} एकूण बिल व खर्च</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">शुद्ध शिल्लक (Net Balance)</span>
          <h3 className={`text-2xl font-extrabold mt-1 ${currentBalance >= 0 ? 'text-[#1A237E]' : 'text-rose-600'}`}>
            ₹ {currentBalance.toLocaleString('en-IN')}
          </h3>
          <p className="text-xs text-slate-500 mt-1">बँक व रोख शिल्लक</p>
        </div>
      </div>

      {/* Category Breakdown Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Income Categories */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <span>जमा स्रोत (Income Breakdown)</span>
          </h3>
          <div className="space-y-3">
            {Object.entries(incomeCategories).length > 0 ? (
              Object.entries(incomeCategories).map(([cat, amt]) => {
                const percentage = totalIncome > 0 ? Math.round((amt / totalIncome) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700">{cat}</span>
                      <span className="font-bold text-emerald-600">₹ {amt.toLocaleString('en-IN')} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 text-center py-4">कोणतीही जमा नोंद नाही.</p>
            )}
          </div>
        </div>

        {/* Expense Categories */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-rose-600" />
            <span>खर्च वर्गीकरण (Expense Breakdown)</span>
          </h3>
          <div className="space-y-3">
            {Object.entries(expenseCategories).length > 0 ? (
              Object.entries(expenseCategories).map(([cat, amt]) => {
                const percentage = totalExpense > 0 ? Math.round((amt / totalExpense) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700">{cat}</span>
                      <span className="font-bold text-rose-600">₹ {amt.toLocaleString('en-IN')} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-rose-500 h-full rounded-full" style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 text-center py-4">कोणताही खर्च नोंदवला नाही.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
