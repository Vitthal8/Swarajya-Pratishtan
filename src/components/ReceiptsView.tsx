import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FileText, Download, Search, CheckCircle2, ShieldCheck, Printer } from 'lucide-react';
import { generateReceiptPDF } from '../utils/exportUtils';

export const ReceiptsView: React.FC = () => {
  const { transactions, settings, setSelectedReceiptTx } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const incomeTransactions = transactions.filter(t => t.type === 'Income');
  const filteredReceipts = incomeTransactions.filter(t => 
    t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.memberName && t.memberName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">डिजिटल पावत्या व प्रूफ्स (Receipts & Proofs)</h2>
          <p className="text-xs text-slate-500 mt-0.5">सर्व वर्गणीदार व देणगीदारांसाठी स्वयंचलित डिजिटल पावत्या.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="पावती क्र. किंवा नाव शोधा..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
      </div>

      {/* Receipts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredReceipts.map((tx) => (
          <div key={tx.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:border-orange-200 transition flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <span className="bg-orange-50 text-orange-800 text-xs font-bold px-2.5 py-1 rounded-lg border border-orange-100">
                  {tx.id}
                </span>
                <span className="text-xs text-slate-500 font-medium">{tx.date}</span>
              </div>

              <h3 className="text-base font-bold text-slate-900 mb-1">{tx.memberName || 'सामान्य देणगीदार'}</h3>
              <p className="text-xs text-slate-600 mb-3">{tx.category} • {tx.paymentMode}</p>

              <div className="bg-slate-50 p-3 rounded-xl mb-4 flex justify-between items-center">
                <span className="text-xs text-slate-500 font-medium">रक्कम (Amount)</span>
                <span className="text-lg font-black text-emerald-600">₹ {tx.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedReceiptTx(tx)}
                className="flex-1 flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 text-slate-700 py-2 rounded-xl font-semibold text-xs transition"
              >
                <FileText className="w-4 h-4" />
                <span>पहा (View)</span>
              </button>

              <button
                onClick={() => generateReceiptPDF(tx, settings)}
                className="flex-1 flex items-center justify-center gap-1.5 bg-[#1A237E] hover:bg-[#12185c] text-white py-2 rounded-xl font-semibold text-xs transition shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>PDF डाऊनलोड</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredReceipts.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">कोणतीही पावती सापडली नाही</h3>
          <p className="text-xs text-slate-500 mt-1">वर्गणी किंवा जमा नोंदणी केल्यावर येथे डिजिटल पावती उपलब्ध होईल.</p>
        </div>
      )}

    </div>
  );
};
