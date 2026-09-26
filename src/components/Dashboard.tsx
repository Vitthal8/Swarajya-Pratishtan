import React from 'react';
import { useApp } from '../context/AppContext';
import { TrendingUp, TrendingDown, Wallet, Users, ArrowUpRight, ArrowDownLeft, Plus, FileText, CheckCircle2 } from 'lucide-react';
import { exportTransactionsToExcel } from '../utils/exportUtils';

export const Dashboard: React.FC = () => {
  const { 
    totalIncome, 
    totalExpense, 
    currentBalance, 
    members, 
    transactions, 
    setIsAddTxModalOpen, 
    setIsAddMemberModalOpen,
    setActiveTab,
    setSelectedReceiptTx 
  } = useApp();

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-[#1A237E] to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="bg-orange-500/20 text-orange-300 text-xs font-semibold px-3 py-1 rounded-full border border-orange-500/30 inline-block mb-2">
              श्री गणेशाय नमः • स्वावलंबन व पारदर्शकता
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">स्वराज्य प्रतिष्ठान हिशोब डॅशबोर्ड</h2>
            <p className="text-slate-300 text-sm mt-1">वर्गणी, देणगी आणि खर्चाचे अचूक व्यवस्थापन एकाच ठिकाणी.</p>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setIsAddTxModalOpen(true)}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-[#FF6B00] hover:bg-[#e05e00] text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg transition"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>नवीन नोंद</span>
            </button>
            <button
              onClick={() => setIsAddMemberModalOpen(true)}
              className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition"
            >
              <Users className="w-4 h-4" />
              <span>सदस्य जोडा</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Income */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">एकूण जमा (Total Income)</p>
            <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">₹ {totalIncome.toLocaleString('en-IN')}</h3>
            <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
              <TrendingUp className="w-3.5 h-3.5" /> वर्गणी व देणगी जमा
            </p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-inner">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
        </div>

        {/* Total Expense */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">एकूण खर्च (Total Expense)</p>
            <h3 className="text-2xl font-extrabold text-rose-600 mt-1">₹ {totalExpense.toLocaleString('en-IN')}</h3>
            <p className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
              <TrendingDown className="w-3.5 h-3.5" /> मंडप, सजावट व इतर
            </p>
          </div>
          <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600 border border-rose-100 shadow-inner">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>

        {/* Net Balance */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">शिल्लक शिल्लक (Net Balance)</p>
            <h3 className={`text-2xl font-extrabold mt-1 ${currentBalance >= 0 ? 'text-[#1A237E]' : 'text-rose-600'}`}>
              ₹ {currentBalance.toLocaleString('en-IN')}
            </h3>
            <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-1">
              <Wallet className="w-3.5 h-3.5 text-orange-500" /> बँकेत व रोख शिल्लक
            </p>
          </div>
          <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 border border-orange-100 shadow-inner">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* Total Members */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between cursor-pointer hover:border-orange-200 transition" onClick={() => setActiveTab('members')}>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">सक्रिय सदस्य (Members)</p>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{members.length}</h3>
            <p className="text-xs text-orange-600 font-medium flex items-center gap-1 mt-1">
              <Users className="w-3.5 h-3.5" /> यादी पहा &rarr;
            </p>
          </div>
          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 border border-blue-100 shadow-inner">
            <Users className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Recent Transactions & Quick Actions Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Transactions Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-slate-800">नुकत्याच झालेली आर्थिक देवाणघेवाण (Recent Ledger)</h3>
            <button
              onClick={() => setActiveTab('ledger')}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 hover:underline"
            >
              सर्व पहा (View All) &rarr;
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold text-xs">
                  <th className="pb-3">दिनांक / प्रकार</th>
                  <th className="pb-3">तपशील / वर्गणीदार</th>
                  <th className="pb-3">माध्यम</th>
                  <th className="pb-3 text-right">रक्कम (₹)</th>
                  <th className="pb-3 text-center">पावती</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition">
                    <td className="py-3">
                      <div className="font-bold text-slate-800 text-xs">{tx.date}</div>
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mt-0.5 ${
                        tx.type === 'Income' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {tx.type === 'Income' ? 'जमा (Income)' : 'खर्च (Expense)'}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="font-semibold text-slate-800 text-xs">{tx.category}</div>
                      <div className="text-slate-500 text-[11px]">{tx.memberName || tx.description}</div>
                    </td>
                    <td className="py-3">
                      <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-lg font-medium">
                        {tx.paymentMode}
                      </span>
                    </td>
                    <td className={`py-3 text-right font-bold text-sm ${
                      tx.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {tx.type === 'Income' ? '+' : '-'} ₹ {tx.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-center">
                      {tx.type === 'Income' ? (
                        <button
                          onClick={() => setSelectedReceiptTx(tx)}
                          className="p-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-lg transition"
                          title="View Digital Receipt"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Menu / Shortcuts */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-3">द्रुत कृती (Quick Actions)</h3>
            <div className="space-y-2.5">
              <button
                onClick={() => setIsAddTxModalOpen(true)}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-900 font-semibold text-sm transition border border-orange-200/50"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center font-bold">₹</div>
                  <span>नवीन वर्गणी / जमा नोंदवा</span>
                </div>
                <span>&rarr;</span>
              </button>

              <button
                onClick={() => setIsAddTxModalOpen(true)}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-900 font-semibold text-sm transition border border-rose-200/50"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-rose-500 text-white flex items-center justify-center font-bold">-</div>
                  <span>खर्च किंवा बिल नोंदवा</span>
                </div>
                <span>&rarr;</span>
              </button>

              <button
                onClick={() => setIsAddMemberModalOpen(true)}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 font-semibold text-sm transition border border-blue-200/50"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">+</div>
                  <span>नवीन सदस्य जोडा</span>
                </div>
                <span>&rarr;</span>
              </button>

              <button
                onClick={() => exportTransactionsToExcel(transactions)}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold text-sm transition border border-emerald-200/50"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">EX</div>
                  <span>एक्सेल फाईल डाउनलोड करा</span>
                </div>
                <span>&rarr;</span>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>सर्व आर्थिक नोंदी पूर्णतः सुरक्षित</span>
          </div>
        </div>

      </div>

    </div>
  );
};
