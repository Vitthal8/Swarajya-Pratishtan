import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { TransactionType, IncomeCategory, ExpenseCategory } from '../types';
import { Plus, X, Upload, Image as ImageIcon } from 'lucide-react';
import { compressImageToDataUrl } from '../utils/imageUtils';

export const AddTransactionModal: React.FC = () => {
  const { 
    isAddTxModalOpen, 
    setIsAddTxModalOpen, 
    addTransaction, 
    updateTransaction, 
    editingTransaction, 
    setEditingTransaction, 
    members 
  } = useApp();

  const isOpen = isAddTxModalOpen || editingTransaction !== null;

  const [type, setType] = useState<TransactionType>('Income');
  const [category, setCategory] = useState<string>('Vargani (Festival Contribution)');
  const [amount, setAmount] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'Online (UPI)' | 'Bank Transfer' | 'Cheque'>('Online (UPI)');
  const [memberId, setMemberId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [receiptUrl, setReceiptUrl] = useState<string>('');
  // Visible error states for image compression and cloud save failures.
  const [imageError, setImageError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setCategory(editingTransaction.category);
      setAmount(String(editingTransaction.amount));
      setPaymentMode(editingTransaction.paymentMode);
      setMemberId(editingTransaction.memberId || '');
      setDescription(editingTransaction.description);
      setReferenceNo(editingTransaction.referenceNo || '');
      setReceiptUrl(editingTransaction.receiptUrl || '');
    } else {
      setType('Income');
      setCategory('Vargani (Festival Contribution)');
      setAmount('');
      setPaymentMode('Online (UPI)');
      setMemberId('');
      setDescription('');
      setReferenceNo('');
      setReceiptUrl('');
    }
  }, [editingTransaction, isAddTxModalOpen]);

  if (!isOpen) return null;

  const incomeCategories: IncomeCategory[] = [
    'Vargani (Festival Contribution)',
    'Donation (General)',
    'Sponsorship',
    'Stall Rent / Ground',
    'Prasad Sale',
    'Other Income'
  ];

  const expenseCategories: ExpenseCategory[] = [
    'Mandap & Decoration',
    'Sound System & Lighting',
    'Pooja & Prasad',
    'Visarjan / Procession',
    'Printing & Publicity',
    'Security & Volunteers',
    'Miscellaneous Expense'
  ];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file after an error
    if (!file) return;
    // Compress before storing: raw screenshots can exceed Firestore's ~1 MiB
    // document limit. Reuses the same helper as KYC docs; rejects non-images
    // and oversized files with a visible Marathi error.
    try {
      setReceiptUrl(await compressImageToDataUrl(file, { maxSize: 1024 }));
      setImageError(null);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'प्रतिमा प्रक्रियेत त्रुटी.');
    }
  };

  const handleClose = () => {
    setIsAddTxModalOpen(false);
    setEditingTransaction(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0 || saving) return;

    const selectedMember = members.find(m => m.id === memberId);
    setSaving(true);
    setSaveError(null);
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, {
          type,
          category,
          amount: Number(amount),
          paymentMode,
          memberId: memberId || undefined,
          memberName: selectedMember ? selectedMember.name : (editingTransaction.memberName || undefined),
          description: description || category,
          referenceNo: referenceNo || undefined,
          receiptUrl: receiptUrl || undefined
        });
      } else {
        await addTransaction({
          date: new Date().toISOString().split('T')[0],
          type,
          category,
          amount: Number(amount),
          paymentMode,
          memberId: memberId || undefined,
          memberName: selectedMember ? selectedMember.name : undefined,
          description: description || category,
          referenceNo: referenceNo || undefined,
          receiptUrl: receiptUrl || undefined
        });
      }
      handleClose();
    } catch (err) {
      // Keep the modal open so the user's entered data is not lost.
      setSaveError(err instanceof Error ? err.message : 'नोंद जतन करता आली नाही.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 my-8">
        
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              {editingTransaction ? 'नोंद संपादित करा (Edit Transaction)' : 'नवीन आर्थिक नोंद (Add Transaction)'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">वर्गणी, देणगी किंवा खर्च तपशील बदला.</p>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Type Selector */}
          <div className="grid grid-cols-2 gap-3 bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => { setType('Income'); setCategory(incomeCategories[0]); }}
              className={`py-2.5 rounded-xl font-bold text-xs transition ${
                type === 'Income' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              📥 जमा (Income / Vargani)
            </button>
            <button
              type="button"
              onClick={() => { setType('Expense'); setCategory(expenseCategories[0]); }}
              className={`py-2.5 rounded-xl font-bold text-xs transition ${
                type === 'Expense' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              📤 खर्च (Expense / Bill)
            </button>
          </div>

          {/* Member Selection (Only for Income) */}
          {type === 'Income' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">सदस्य निवडा (Member / Contributor)</label>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              >
                <option value="">बाह्य देणगीदार / इतर (External / General)</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.id} - {m.role})</option>
                ))}
              </select>
            </div>
          )}

          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">श्रेणी (Category)</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            >
              {type === 'Income' ? (
                incomeCategories.map(c => <option key={c} value={c}>{c}</option>)
              ) : (
                expenseCategories.map(c => <option key={c} value={c}>{c}</option>)
              )}
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">रक्कम (Amount in ₹) *</label>
            <input
              type="number"
              required
              min="1"
              placeholder="उदा. ५०००"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          {/* Payment Mode */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">पेमेंट माध्यम (Mode)</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800"
              >
                <option value="Online (UPI)">Online (UPI)</option>
                <option value="Cash">Cash (रोख)</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">रेफरन्स नं. (UPI / Ref No)</label>
              <input
                type="text"
                placeholder="उदा. UPI/123456"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">तपशील / टीप (Description / Narration)</label>
            <input
              type="text"
              placeholder="उदा. गणेशोत्सव वर्गणी वर्ष २०२६"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800"
            />
          </div>

          {/* Proof Upload */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">पेमेंट स्क्रीनशॉट / बिल पुरावा (Proof Upload)</label>
            <div className="flex items-center gap-3">
              <label className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 hover:border-orange-500 bg-slate-50 p-3 rounded-xl cursor-pointer text-xs font-semibold text-slate-600 transition">
                <Upload className="w-4 h-4 text-orange-500" />
                <span>{receiptUrl ? 'पुरावा बदला (Change Image)' : 'स्क्रीनशॉट किंवा बिल अपलोड करा'}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              {receiptUrl && (
                <div className="w-12 h-12 rounded-xl border border-slate-200 overflow-hidden bg-slate-900 shrink-0">
                  <img src={receiptUrl} alt="Proof" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
            {imageError && (
              <p className="text-xs text-rose-600 font-semibold mt-1.5">{imageError}</p>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            {saveError && (
              <p className="text-xs text-rose-600 font-semibold bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{saveError}</p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
              >
                रद्द करा
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-60"
              >
                {saving ? 'जतन होत आहे…' : editingTransaction ? 'बदल जतन करा (Update)' : 'नोंद जतन करा (Save)'}
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
