import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Receipt, Search, Plus, FileSpreadsheet, Trash2, Pencil, FileText, Image as ImageIcon, Filter } from 'lucide-react';
import { exportTransactionsToExcel } from '../utils/exportUtils';
import { ConfirmDialog } from './ConfirmDialog';

export const LedgerView: React.FC = () => {
  const { transactions, deleteTransaction, setIsAddTxModalOpen, setEditingTransaction, setSelectedReceiptTx } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Income' | 'Expense'>('All');
  const [modeFilter, setModeFilter] = useState<string>('All');
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  // Confirmation before permanently deleting a financial record (was instant).
  const [pendingDelete, setPendingDelete] = useState<{ id: string; label: string } | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    try {
      await deleteTransaction(pendingDelete.id);
      setPendingDelete(null);
      setDeleteError(null);
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : 'डिलीट अयशस्वी झाले.');
    } finally {
      setDeleteBusy(false);
    }
  };

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (t.memberName && t.memberName.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          (t.referenceNo && t.referenceNo.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === 'All' || t.type === typeFilter;
    const matchesMode = modeFilter === 'All' || t.paymentMode === modeFilter;
    return matchesSearch && matchesType && matchesMode;
  });

  const totalFilteredAmount = filteredTransactions.reduce((sum, t) => {
    return t.type === 'Income' ? sum + t.amount : sum - t.amount;
  }, 0);

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800">हिशोब व वर्गणी लेजर (Financial Ledger)</h2>
          <p className="text-xs text-slate-500 mt-0.5">सर्व जमा आणि खर्चाच्या नोंदी, डिजिटल पावत्या व प्रूफ्स.</p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => exportTransactionsToExcel(filteredTransactions)}
            className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs font-semibold transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Excel Export</span>
          </button>
          <button
            onClick={() => setIsAddTxModalOpen(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-[#FF6B00] hover:bg-[#e05e00] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md transition"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>नवीन नोंद जोडा</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col lg:flex-row gap-3 justify-between items-center">
        <div className="relative w-full lg:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="तपशील, वर्गणीदार, किंवा संदर्भ क्रमांक शोधा..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          {/* Type Filter */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            {(['All', 'Income', 'Expense'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  typeFilter === type
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type === 'All' ? 'सर्व (All)' : type === 'Income' ? 'जमा (Income)' : 'खर्च (Expense)'}
              </button>
            ))}
          </div>

          {/* Payment Mode Filter */}
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="All">सर्व माध्यम (All Modes)</option>
            <option value="Cash">Cash (रोख)</option>
            <option value="Online (UPI)">Online (UPI)</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Cheque">Cheque</option>
          </select>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-semibold text-xs">
                <th className="p-4">दिनांक</th>
                <th className="p-4">प्रकार / वर्गणीदार</th>
                <th className="p-4">श्रेणी (Category)</th>
                <th className="p-4">तपशील व संदर्भ</th>
                <th className="p-4">माध्यम</th>
                <th className="p-4 text-right">रक्कम (₹)</th>
                <th className="p-4 text-center">पुरावा / पावती</th>
                <th className="p-4 text-center">कृती</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50 transition">
                  <td className="p-4 font-bold text-slate-800 text-xs whitespace-nowrap">{tx.date}</td>
                  <td className="p-4">
                    <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold mb-1 ${
                      tx.type === 'Income' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {tx.type === 'Income' ? 'जमा' : 'खर्च'}
                    </span>
                    <div className="font-semibold text-slate-900 text-xs">{tx.memberName || 'इतर / बाह्य'}</div>
                  </td>
                  <td className="p-4 font-medium text-slate-700 text-xs">{tx.category}</td>
                  <td className="p-4">
                    <div className="text-slate-800 text-xs">{tx.description}</div>
                    {tx.referenceNo && <div className="text-[10px] text-slate-400 font-mono">Ref: {tx.referenceNo}</div>}
                  </td>
                  <td className="p-4">
                    <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-lg font-medium">
                      {tx.paymentMode}
                    </span>
                  </td>
                  <td className={`p-4 text-right font-extrabold text-sm ${
                    tx.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                    {tx.type === 'Income' ? '+' : '-'} ₹ {tx.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {tx.receiptUrl && (
                        <button
                          onClick={() => setPreviewImageUrl(tx.receiptUrl || null)}
                          className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition"
                          title="View Payment Proof Screenshot"
                        >
                          <ImageIcon className="w-4 h-4" />
                        </button>
                      )}
                      {tx.type === 'Income' && (
                        <button
                          onClick={() => setSelectedReceiptTx(tx)}
                          className="p-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-lg transition"
                          title="Download Digital PDF Receipt"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      )}
                      {!tx.receiptUrl && tx.type !== 'Income' && (
                        <span className="text-slate-300 text-xs">-</span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => setEditingTransaction(tx)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="नोंद बदला (Edit)"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { setDeleteError(null); setPendingDelete({ id: tx.id, label: `${tx.description || tx.category} — ₹${tx.amount.toLocaleString('en-IN')}` }); }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="नोंद डिलीट करा"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length === 0 && (
          <div className="p-12 text-center">
            <Receipt className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700">कोणतीही नोंद सापडली नाही</h3>
            <p className="text-xs text-slate-500 mt-1">कृपया शोध निकष किंवा फिल्टर बदला.</p>
          </div>
        )}

        {/* Footer Net */}
        <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-between items-center text-sm font-bold">
          <span className="text-slate-600">फिल्टर्ड एकूण शिल्लक (Filtered Net):</span>
          <span className={totalFilteredAmount >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
            ₹ {totalFilteredAmount.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Image Proof Preview Modal */}
      {previewImageUrl && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-base">पेमेंट पुरावा / बिल (Payment Proof)</h3>
              <button
                onClick={() => setPreviewImageUrl(null)}
                className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600"
              >
                ✕
              </button>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 flex items-center justify-center">
              <img src={previewImageUrl} alt="Payment Proof" className="max-h-96 object-contain" />
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setPreviewImageUrl(null)}
                className="bg-[#1A237E] text-white px-5 py-2 rounded-xl text-xs font-bold"
              >
                बंद करा (Close)
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="नोंद डिलीट करायची?"
        message={pendingDelete ? `"${pendingDelete.label}" ही नोंद कायमची हटवली जाईल. हे पूर्ववत करता येणार नाही.` : ''}
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => { setPendingDelete(null); setDeleteError(null); }}
      />
      {deleteError && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-rose-600 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg">
          {deleteError}
        </div>
      )}

    </div>
  );
};
