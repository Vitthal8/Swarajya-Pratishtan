import React from 'react';
import { useApp } from '../context/AppContext';
import { generateReceiptPDF } from '../utils/exportUtils';
import { Download, X, Printer, ShieldCheck, Landmark } from 'lucide-react';

export const ReceiptModal: React.FC = () => {
  const { selectedReceiptTx, setSelectedReceiptTx, settings } = useApp();

  if (!selectedReceiptTx) return null;

  const tx = selectedReceiptTx;

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 my-8">
        
        {/* Modal Close */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Landmark className="w-5 h-5 text-orange-600" />
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">डिजिटल पावती (Digital Receipt)</h3>
          </div>
          <button
            onClick={() => setSelectedReceiptTx(null)}
            className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Card / Preview */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-5 shadow-inner">
          
          <div className="text-center border-b border-slate-200 pb-4">
            <h2 className="text-xl font-extrabold text-[#1A237E]">{settings.mandalName}</h2>
            <p className="text-xs text-slate-600 mt-0.5">{settings.tagline}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{settings.address}</p>
          </div>

          <div className="flex justify-between items-center text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-100">
            <div>
              <span className="text-slate-400 block text-[10px]">पावती क्र. (Receipt No)</span>
              <span className="font-bold text-slate-800">{tx.id}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block text-[10px]">दिनांक (Date)</span>
              <span className="font-bold text-slate-800">{tx.date}</span>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-700 bg-white p-4 rounded-xl border border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">वर्गणीदार / नाव:</span>
              <span className="font-bold text-slate-900">{tx.memberName || 'सामान्य देणगीदार'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">वर्गणी प्रकार:</span>
              <span className="font-semibold text-slate-800">{tx.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">पेमेंट माध्यम:</span>
              <span className="font-semibold text-slate-800">{tx.paymentMode} {tx.referenceNo ? `(${tx.referenceNo})` : ''}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">तपशील:</span>
              <span className="font-medium text-slate-800">{tx.description}</span>
            </div>
          </div>

          {/* Amount Box */}
          <div className="bg-gradient-to-r from-orange-500 to-amber-600 p-4 rounded-2xl text-white flex justify-between items-center shadow-md">
            <div>
              <span className="text-xs text-orange-100 block font-medium">प्राप्त एकूण रक्कम</span>
              <span className="text-xs text-orange-200">Amount Received</span>
            </div>
            <span className="text-2xl font-black">₹ {tx.amount.toLocaleString('en-IN')}/-</span>
          </div>

          {/* Signatures */}
          <div className="flex justify-between pt-2 text-[11px] text-slate-600">
            <div>
              <span className="font-bold block text-slate-800">{settings.treasurerName}</span>
              <span>(खजिनदार / Treasurer)</span>
            </div>
            <div className="text-right">
              <span className="font-bold block text-slate-800">{settings.presidentName}</span>
              <span>(अध्यक्ष / President)</span>
            </div>
          </div>

        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => setSelectedReceiptTx(null)}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
          >
            बंद करा (Close)
          </button>
          <button
            onClick={() => generateReceiptPDF(tx, settings)}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#1A237E] hover:bg-[#12185c] text-white font-bold text-xs rounded-xl shadow-md transition"
          >
            <Download className="w-4 h-4" />
            <span>PDF डाऊनलोड करा</span>
          </button>
        </div>

      </div>
    </div>
  );
};
