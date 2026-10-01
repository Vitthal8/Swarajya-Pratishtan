import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AppUserRole } from '../types';
import { Phone, Lock, User, ShieldCheck, KeyRound, ArrowRight, UserPlus, LogIn, Landmark, Camera } from 'lucide-react';
import { compressImageToDataUrl } from '../utils/imageUtils';

export const AuthModal: React.FC = () => {
  const { currentUser, loginUser, registerUser, settings } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Login Form
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPin, setLoginPin] = useState('');
  
  // Register Form
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regConfirmPin, setRegConfirmPin] = useState('');
  const [regRole, setRegRole] = useState<AppUserRole>('member');
  const [regPhoto, setRegPhoto] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  // Status & Error
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // If already logged in, do not show screen
  if (currentUser) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await loginUser(loginPhone, loginPin);
      if (!res.success) {
        setError(res.error || 'लॉगिन अयशस्वी झाले. कृपया पुन्हा तपासा.');
      }
    } catch (err: any) {
      setError('काहीतरी त्रुटी आली. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (regPin !== regConfirmPin) {
      setError('पासवर्ड / पिन जुळत नाही. कृपया तपासा.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await registerUser({
        name: regName,
        phone: regPhone,
        pin: regPin,
        confirmPin: regConfirmPin, // re-validated centrally in validateRegistration()
        role: regRole,
        photo: regPhoto ?? undefined,
      });
      if (!res.success) {
        setError(res.error || 'नोंदणी अयशस्वी झाली.');
      } else if (res.error) {
        // success:true with an error message = offline fallback; surface the warning.
        setError(res.error);
      }
    } catch (err: any) {
      setError('नोंदणी दरम्यान त्रुटी आली.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 my-8 border border-slate-100">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-gradient-to-tr from-[#1A237E] to-[#FF6B00] rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-orange-500/20 text-[#FFD700]">
            <Landmark className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {settings.mandalName || 'श्री स्वराज्य प्रतिष्ठान'}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            सुरक्षित हिशोब व वर्गणी व्यवस्थापन प्रणाली
          </p>
        </div>

        {/* Tab Switcher: Login / Register */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl gap-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs transition ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>लॉगिन (Login)</span>
          </button>

          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs transition ${
              mode === 'register'
                ? 'bg-white text-[#FF6B00] shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>नवीन नोंदणी (Register)</span>
          </button>
        </div>

        {/* Error Notice */}
        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-700 flex items-start gap-2.5 animate-in fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-1.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                मोबाईल नंबर (Mobile Number) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="१० अंकी मोबाईल नंबर टाका"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  सुरक्षा पिन / पासवर्ड (PIN) *
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  placeholder="आपला ४ किंवा ६ अंकी पिन टाका"
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-[#1A237E] hover:bg-[#12185c] text-white font-bold text-sm rounded-xl shadow-md transition disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              <span>{isLoading ? 'पडताळणी करत आहे...' : 'लॉगिन करा (Login)'}</span>
            </button>

            {/* Help note — credentials are never shown in the UI */}
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200/80 text-[11px] text-amber-900 space-y-1">
              <span className="font-bold flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                मदत (Help):
              </span>
              <p>अकाउंटसाठी मंडळ सचिव / कोशाध्याक्ष यांच्याकडून आपला मोबाईल नंबर व पिन मिळवा. पहिल्यांदा वापरत असाल तर "नोंदणी करा" वापरा.</p>
            </div>
          </form>
        ) : (
          /* REGISTER FORM */
          <form onSubmit={handleRegister} className="space-y-3.5">
            {/* Profile photo picker (compressed client-side) */}
            <div className="flex items-center gap-3">
              <input
                id="reg-photo-input"
                type="file"
                accept="image/*"
                capture="user"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (!f) return;
                  setPhotoBusy(true);
                  try {
                    setRegPhoto(await compressImageToDataUrl(f, { maxSize: 512 }));
                  } catch { /* ignore bad image, user can retry */ }
                  finally { setPhotoBusy(false); }
                }}
              />
              <button
                type="button"
                onClick={() => document.getElementById('reg-photo-input')?.click()}
                className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-dashed border-slate-300 hover:border-orange-400 bg-slate-50 flex items-center justify-center text-slate-400 shrink-0"
                title="प्रोफाइल फोटो निवडा"
              >
                {regPhoto ? (
                  <img src={regPhoto} alt="प्रोफाइल" className="w-full h-full object-cover" />
                ) : (
                  <Camera className={`w-6 h-6 ${photoBusy ? 'animate-pulse' : ''}`} />
                )}
              </button>
              <div className="text-[11px] text-slate-500">
                <p className="font-bold text-slate-700">प्रोफाइल फोटो (ऐच्छिक)</p>
                <p>{photoBusy ? 'फोटो लहान करत आहे…' : 'क्लिक करून फोटो निवडा — आपोआप compress होतो.'}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                पूर्ण नाव (Full Name) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="उदा. सचिन मोरे"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                मोबाईल नंबर (Mobile Number) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="१० अंकी मोबाईल नंबर टाका"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                मंडळात भूमिका / पद (Role)
              </label>
              <select
                value={regRole}
                onChange={(e) => setRegRole(e.target.value as AppUserRole)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="president">अध्यक्ष (President)</option>
                <option value="treasurer">खजिनदार (Treasurer)</option>
                <option value="secretary">सचिव (Secretary)</option>
                <option value="admin">व्यवस्थापक / ॲडमिन (Admin)</option>
                <option value="member">कार्यकारी सदस्य (Member)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  सुरक्षा पिन (PIN) *
                </label>
                <input
                  type="password"
                  required
                  placeholder="४ ते ६ अंक"
                  value={regPin}
                  onChange={(e) => setRegPin(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold tracking-widest text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  पिन खात्री करा *
                </label>
                <input
                  type="password"
                  required
                  placeholder="पिन पुन्हा टाका"
                  value={regConfirmPin}
                  onChange={(e) => setRegConfirmPin(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold tracking-widest text-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-sm rounded-xl shadow-md transition mt-2 disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isLoading ? 'नोंदणी करत आहे...' : 'खाते तयार करा (Register)'}</span>
            </button>
          </form>
        )}

        {/* Security badge footer */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>सुरक्षित स्थानिक आणि क्लाउड प्रमाणीकरण (Secure PIN Protection)</span>
        </div>

      </div>
    </div>
  );
};
