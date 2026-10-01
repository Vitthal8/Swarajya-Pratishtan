import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Users, Search, Plus, Phone, MapPin, Award, Trash2, Pencil, FileSpreadsheet, CheckCircle, IdCard, Camera, CreditCard } from 'lucide-react';
import { exportMembersToExcel } from '../utils/exportUtils';
import { DocumentUploadSection } from './DocumentUploadSection';
import { ConfirmDialog } from './ConfirmDialog';
import { MemberDocuments } from '../types';

/** Small KYC completeness badge shown on member cards. */
const KycBadge: React.FC<{ docs?: MemberDocuments }> = ({ docs }) => {
  const items = [
    { ok: !!docs?.profile, icon: <Camera className="w-3 h-3" />, title: 'प्रोफाइल फोटो' },
    { ok: !!docs?.aadhaar, icon: <IdCard className="w-3 h-3" />, title: 'आधार कार्ड' },
    { ok: !!docs?.pan, icon: <CreditCard className="w-3 h-3" />, title: 'पॅन कार्ड' },
  ];
  return (
    <div className="flex items-center gap-1" title="कागदपत्र स्थिती">
      {items.map((it, i) => (
        <span
          key={i}
          title={`${it.title}: ${it.ok ? 'अपलोड केले ✓' : 'बाकी ✗'}`}
          className={`p-1 rounded-lg ${it.ok ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-300'}`}
        >
          {it.icon}
        </span>
      ))}
    </div>
  );
};

export const MembersView: React.FC = () => {
  const { members, deleteMember, updateMember, setIsAddMemberModalOpen, setEditingMember, transactions } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('All');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  // Local draft of the selected member's KYC docs; saved via updateMember.
  const [docsDraft, setDocsDraft] = useState<MemberDocuments | null>(null);
  // Confirmation before permanently deleting a member (was instant).
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    try {
      await deleteMember(pendingDelete.id);
      setPendingDelete(null);
      setDeleteError(null);
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : 'डिलीट अयशस्वी झाले.');
    } finally {
      setDeleteBusy(false);
    }
  };

  const roles = ['All', 'President', 'Treasurer', 'Secretary', 'Core Member', 'General Member', 'Patron'];

  const filteredMembers = members.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.phone.includes(searchTerm) || 
                          m.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'All' || m.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const selectedMember = members.find(m => m.id === selectedMemberId);
  const memberTransactions = selectedMember ? transactions.filter(t => t.memberId === selectedMember.id) : [];

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800">सदस्य निर्देशिका (Member Directory)</h2>
          <p className="text-xs text-slate-500 mt-0.5">प्रतिष्ठानाचे सर्व पदाधिकारी, कार्यकर्ते व वर्गणीदार सदस्य.</p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => exportMembersToExcel(members)}
            className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs font-semibold transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Excel Export</span>
          </button>
          <button
            onClick={() => setIsAddMemberModalOpen(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-[#FF6B00] hover:bg-[#e05e00] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md transition"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>नवीन सदस्य जोडा</span>
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-3 justify-between items-center">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="नाव, मोबाईल किंवा पत्ता शोधा..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {roles.map((role) => (
            <button
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedRole === role
                  ? 'bg-[#1A237E] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Members Grid / Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMembers.map((member) => (
          <div 
            key={member.id} 
            className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:border-orange-200 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-orange-50 text-orange-700 px-2 py-0.5 rounded border border-orange-100">
                    {member.id} • {member.role}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{member.name}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingMember(member)}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    title="सदस्य माहिती बदला"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setDeleteError(null); setPendingDelete({ id: member.id, name: member.name }); }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="सदस्य डिलीट करा"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {member.documents?.profile ? (
                      <img src={member.documents.profile} alt="" className="w-8 h-8 rounded-full object-cover border border-orange-200" />
                    ) : (
                      <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-300"><Camera className="w-4 h-4" /></span>
                    )}
                    <a href={`tel:${member.phone}`} className="hover:text-orange-600 font-medium">{member.phone}</a>
                  </div>
                  <KycBadge docs={member.documents} />
                </div>
                <div className="flex items-center gap-2 pl-10">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{member.address}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 block">एकूण वर्गणी (Contribution)</span>
                <span className="text-sm font-bold text-emerald-600">₹ {member.totalContribution.toLocaleString('en-IN')}</span>
              </div>
              <button
                onClick={() => { setSelectedMemberId(member.id); setDocsDraft(member.documents ?? {}); }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 text-slate-700 font-semibold text-xs rounded-xl transition"
              >
                इतिहास (History)
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">कोणताही सदस्य सापडला नाही</h3>
          <p className="text-xs text-slate-500 mt-1">कृपया शोध निकष तपासा किंवा नवीन सदस्य जोडा.</p>
        </div>
      )}

      {/* Member History Modal */}
      {selectedMember && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                {selectedMember.documents?.profile ? (
                  <img src={selectedMember.documents.profile} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-orange-200" />
                ) : (
                  <span className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-300"><Camera className="w-6 h-6" /></span>
                )}
                <div>
                  <span className="text-xs font-bold bg-orange-50 text-orange-700 px-2.5 py-1 rounded-full border border-orange-100">
                    {selectedMember.id} • {selectedMember.role}
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-1">{selectedMember.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedMember.phone} | {selectedMember.address}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedMemberId(null)}
                className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500 font-medium">एकूण दिलेली वर्गणी / देणगी</span>
                <h4 className="text-2xl font-black text-emerald-600">₹ {selectedMember.totalContribution.toLocaleString('en-IN')}</h4>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 font-medium">सदस्यत्व दिनांक</span>
                <p className="text-sm font-bold text-slate-800">{selectedMember.joinDate}</p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-800 mb-3">वर्गणी व देणगी इतिहास (Contribution History)</h4>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {memberTransactions.length > 0 ? (
                  memberTransactions.map(t => (
                    <div key={t.id} className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-xl text-xs">
                      <div>
                        <div className="font-bold text-slate-800">{t.category}</div>
                        <div className="text-slate-500">{t.date} • {t.paymentMode} {t.referenceNo ? `(${t.referenceNo})` : ''}</div>
                      </div>
                      <span className="font-bold text-emerald-600 text-sm">+ ₹ {t.amount.toLocaleString('en-IN')}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 text-center py-6">या सदस्याची कोणतीही वर्गणी नोंदवली नाही.</p>
                )}
              </div>
            </div>

            {/* KYC documents: view existing + upload/update Aadhaar & PAN */}
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <DocumentUploadSection value={docsDraft ?? {}} onChange={setDocsDraft} />
              {docsDraft && (docsDraft.aadhaar || docsDraft.pan) && (
                <div className="grid grid-cols-2 gap-2">
                  {docsDraft.aadhaar && (
                    <figure className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                      <img src={docsDraft.aadhaar} alt="आधार कार्ड" className="w-full h-36 object-contain bg-white" />
                      <figcaption className="text-[10px] font-bold text-center py-1 text-slate-600">आधार कार्ड (Aadhaar)</figcaption>
                    </figure>
                  )}
                  {docsDraft.pan && (
                    <figure className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                      <img src={docsDraft.pan} alt="पॅन कार्ड" className="w-full h-36 object-contain bg-white" />
                      <figcaption className="text-[10px] font-bold text-center py-1 text-slate-600">पॅन कार्ड (PAN)</figcaption>
                    </figure>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  if (!selectedMemberId) return;
                  updateMember(selectedMemberId, { documents: docsDraft ?? {} });
                  setSelectedMemberId(null);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition"
              >
                कागदपत्रे जतन करा (Save Docs)
              </button>
              <button
                onClick={() => setSelectedMemberId(null)}
                className="bg-[#1A237E] text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md"
              >
                बंद करा (Close)
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="सदस्य डिलीट करायचा?"
        message={pendingDelete ? `"${pendingDelete.name}" या सदस्याची नोंद कायमची हटवली जाईल. हे पूर्ववत करता येणार नाही.` : ''}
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
