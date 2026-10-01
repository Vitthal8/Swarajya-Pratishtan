import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, UserPlus } from 'lucide-react';
import { DocumentUploadSection } from './DocumentUploadSection';
import { MemberDocuments } from '../types';

export const AddMemberModal: React.FC = () => {
  const { 
    isAddMemberModalOpen, 
    setIsAddMemberModalOpen, 
    addMember, 
    updateMember, 
    editingMember, 
    setEditingMember 
  } = useApp();

  const isOpen = isAddMemberModalOpen || editingMember !== null;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'President' | 'Treasurer' | 'Secretary' | 'Core Member' | 'General Member' | 'Patron'>('General Member');
  const [address, setAddress] = useState('');
  const [documents, setDocuments] = useState<MemberDocuments>({});
  // Visible error + busy state so a failed cloud save never closes the modal
  // silently (previously addMember/updateMember rejections were unhandled).
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingMember) {
      setName(editingMember.name);
      setPhone(editingMember.phone);
      setRole(editingMember.role);
      setAddress(editingMember.address);
      setDocuments(editingMember.documents ?? {});
    } else {
      setName('');
      setPhone('');
      setRole('General Member');
      setAddress('');
      setDocuments({});
    }
    // Reset transient save state whenever the modal is (re)opened.
    setSaveError(null);
    setSaving(false);
  }, [editingMember, isAddMemberModalOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsAddMemberModalOpen(false);
    setEditingMember(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || saving) return;

    setSaving(true);
    setSaveError(null);
    try {
      if (editingMember) {
        await updateMember(editingMember.id, {
          name,
          phone,
          role,
          address: address || 'पुणे',
          documents,
        });
      } else {
        await addMember({
          name,
          phone,
          role,
          address: address || 'पुणे',
          joinDate: new Date().toISOString().split('T')[0],
          status: 'Active',
          documents,
        });
      }
      handleClose();
    } catch (err) {
      // Keep the modal open so entered data is not lost.
      setSaveError(err instanceof Error ? err.message : 'सदस्य जतन करता आला नाही.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
        
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              {editingMember ? 'सदस्य माहिती बदला (Edit Member)' : 'नवीन सदस्य जोडा (Add Member)'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">प्रतिष्ठानाचा कार्यकर्ता वा वर्गणीदार.</p>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">पूर्ण नाव (Full Name) *</label>
            <input
              type="text"
              required
              placeholder="उदा. राहुल संतोष शेलार"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">मोबाईल नंबर (Phone Number) *</label>
            <input
              type="tel"
              required
              placeholder="उदा. 9822012345"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">हुद्दा / पद (Role)</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-800 focus:outline-none"
            >
              <option value="President">President (अध्यक्ष)</option>
              <option value="Treasurer">Treasurer (खजिनदार)</option>
              <option value="Secretary">Secretary (सर्चिटणीस)</option>
              <option value="Core Member">Core Member (प्रमुख कार्यकर्ते)</option>
              <option value="General Member">General Member (सर्वसाधारण सदस्य)</option>
              <option value="Patron">Patron (संरक्षक)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">पत्ता (Address)</label>
            <input
              type="text"
              placeholder="उदा. सदाशिव पेठ, पुणे"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-800"
            />
          </div>

          {/* Profile photo + Aadhaar + PAN card uploads */}
          <DocumentUploadSection value={documents} onChange={setDocuments} />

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
                {saving ? 'जतन होत आहे…' : editingMember ? 'बदल जतन करा (Update)' : 'सदस्य जतन करा (Save)'}
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
};
