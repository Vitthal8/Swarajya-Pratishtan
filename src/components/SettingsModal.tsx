import React, { useState, useEffect } from 'react';
import { useApp, verifyPin } from '../context/AppContext';
import { X, Settings as SettingsIcon, Lock, KeyRound } from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const { isSettingsModalOpen, setIsSettingsModalOpen, settings, updateSettings, currentUser } = useApp();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [mandalName, setMandalName] = useState(settings.mandalName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [address, setAddress] = useState(settings.address);
  const [presidentName, setPresidentName] = useState(settings.presidentName);
  const [treasurerName, setTreasurerName] = useState(settings.treasurerName);
  const [secretaryName, setSecretaryName] = useState(settings.secretaryName);
  const [financialYear, setFinancialYear] = useState(settings.financialYear);
  const [upiId, setUpiId] = useState(settings.upiId);
  const [phone, setPhone] = useState(settings.phone);

  useEffect(() => {
    if (isSettingsModalOpen) {
      setIsAuthenticated(false);
      setPasswordInput('');
      setPasswordError(false);
      setMandalName(settings.mandalName);
      setTagline(settings.tagline);
      setAddress(settings.address);
      setPresidentName(settings.presidentName);
      setTreasurerName(settings.treasurerName);
      setSecretaryName(settings.secretaryName);
      setFinancialYear(settings.financialYear);
      setUpiId(settings.upiId);
      setPhone(settings.phone);
    }
  }, [isSettingsModalOpen, settings]);

  if (!isSettingsModalOpen) return null;

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying) return; // prevent duplicate submissions while hashing
    setVerifying(true);
    try {
      // Gate against the logged-in user's own PIN by re-hashing the entered
      // PIN and comparing with the stored salted hash ("hash:salt").
      // The previous code compared the raw PIN with the stored hash, which
      // could never succeed for real PINs. Never log/display the PIN or hash.
      const ok = !!(currentUser?.pin) && (await verifyPin(passwordInput, currentUser.pin));
      setIsAuthenticated(ok);
      setPasswordError(!ok);
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      mandalName,
      tagline,
      address,
      presidentName,
      treasurerName,
      secretaryName,
      financialYear,
      upiId,
      phone
    });
    setIsSettingsModalOpen(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 my-8">
        
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 flex items-center justify-center text-[#FF6B00]">
              {isAuthenticated ? <SettingsIcon className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">
                {isAuthenticated ? 'प्रतिष्ठान सेटिंग्स (Mandal Settings)' : 'पासवर्ड संरक्षण (Password Required)'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAuthenticated ? 'मंडळाचे नाव, पत्ता व पदाधिकारी माहिती बदला.' : 'सेटिंग्ज उघडण्यासाठी सुरक्षा पासवर्ड टाका.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsModalOpen(false)}
            className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isAuthenticated ? (
          <form onSubmit={handlePasswordSubmit} className="space-y-4 py-3">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800 flex items-start gap-3">
              <KeyRound className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block mb-1">सुरक्षित क्षेत्र (Restricted Area)</span>
                मंडळाच्या सेटिंग्समध्ये बदल करण्यासाठी अधिकृत पासवर्ड आवश्यक आहे.
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">सुरक्षा पासवर्ड टाка (Enter Password) *</label>
              <input
                type="password"
                required
                autoFocus
                placeholder="Enter 6 digit password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);                  setPasswordError(false);
                }}
                className={`w-full bg-slate-50 border ${passwordError ? 'border-rose-500 bg-rose-50/30' : 'border-slate-200'} px-4 py-3 rounded-xl text-sm font-bold text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/30 tracking-widest`}
              />
              {passwordError && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5">चुकीचा पासवर्ड! कृपया पुन्हा प्रयत्न करा.</p>
              )} 
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
              >
                रद्द करा
              </button>
              <button
                type="submit"
                disabled={verifying}
                className="px-6 py-2.5 bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-60"
              >
                {verifying ? 'तपासणी सुरू...' : 'पडताळणी करा (Verify)'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">मंडळाचे नाव (Mandal Name) *</label>
              <input
                type="text"
                required
                value={mandalName}
                onChange={(e) => setMandalName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">टॅगलाईन / ब्रीदवाक्य (Tagline)</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">पत्ता (Address)</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">अध्यक्ष (President)</label>
                <input
                  type="text"
                  value={presidentName}
                  onChange={(e) => setPresidentName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">खजिनदार (Treasurer)</label>
                <input
                  type="text"
                  value={treasurerName}
                  onChange={(e) => setTreasurerName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">आर्थिक वर्ष (Financial Year)</label>
                <input
                  type="text"
                  value={financialYear}
                  onChange={(e) => setFinancialYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">युपीआय आयडी (UPI ID)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
              >
                रद्द करा
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                बदल जतन करा (Save)
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
