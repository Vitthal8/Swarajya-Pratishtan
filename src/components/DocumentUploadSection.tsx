import React, { useRef, useState } from 'react';
import { Camera, FileText, CreditCard, X, UploadCloud, CheckCircle2 } from 'lucide-react';
import { MemberDocuments, KycDocType } from '../types';
import { compressImageToDataUrl } from '../utils/imageUtils';

interface DocMeta {
  key: KycDocType;
  label: string;
  hint: string;
  icon: React.ReactNode;
  maxSize: number;
}

const DOC_META: DocMeta[] = [
  { key: 'profile', label: 'प्रोफाइल फोटो (Photo)', hint: 'चांगला चेहरा दिसणारा फोटो', icon: <Camera className="w-4 h-4" />, maxSize: 512 },
  { key: 'aadhaar', label: 'आधार कार्ड (Aadhaar)', hint: 'समोरची बाजू, स्पष्ट अंक', icon: <FileText className="w-4 h-4" />, maxSize: 1024 },
  { key: 'pan', label: 'पॅन कार्ड (PAN Card)', hint: 'नाव व PAN नंबर वाचनीय', icon: <CreditCard className="w-4 h-4" />, maxSize: 1024 },
];

/**
 * Reusable KYC document picker used by both "Add Member" and "Edit Member".
 * Images are compressed client-side (see imageUtils) so each fits well under
 * the 1 MiB Firestore document limit before being handed up via onChange.
 */
export const DocumentUploadSection: React.FC<{
  value?: MemberDocuments;
  onChange: (docs: MemberDocuments) => void;
}> = ({ value, onChange }) => {
  const docs = value ?? {};
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [busyKey, setBusyKey] = useState<KycDocType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<KycDocType | null>(null);

  const handleFile = async (meta: DocMeta, file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusyKey(meta.key);
    try {
      const dataUrl = await compressImageToDataUrl(file, { maxSize: meta.maxSize });
      onChange({ ...docs, [meta.key]: dataUrl });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'प्रतिमा अपलोड अयशस्वी.');
    } finally {
      setBusyKey(null);
    }
  };

  const removeDoc = (key: KycDocType) => {
    const next = { ...docs };
    delete next[key];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
        कागदपत्रे अपलोड करा (KYC Documents — ऐच्छिक)
      </p>

      <div className="grid grid-cols-3 gap-2">
        {DOC_META.map((meta) => {
          const img = docs[meta.key];
          const busy = busyKey === meta.key;
          return (
            <div key={meta.key} className="relative border border-slate-200 rounded-xl bg-slate-50 p-2 flex flex-col items-center gap-1.5">
              <input
                ref={(el) => { inputRefs.current[meta.key] = el; }}
                type="file"
                accept="image/*"
                capture={meta.key === 'profile' ? 'user' : 'environment'}
                className="hidden"
                onChange={(e) => { handleFile(meta, e.target.files?.[0]); e.target.value = ''; }}
              />

              {img ? (
                <button
                  type="button"
                  onClick={() => setPreview(preview === meta.key ? null : meta.key)}
                  className="w-full h-16 rounded-lg overflow-hidden border border-emerald-200 bg-white"
                  title="पहा (View)"
                >
                  <img src={img} alt={meta.label} className="w-full h-full object-cover" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => inputRefs.current[meta.key]?.click()}
                  className="w-full h-16 rounded-lg border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-1 text-slate-400 hover:border-orange-400 hover:text-orange-500 transition disabled:opacity-50"
                >
                  {busy ? <UploadCloud className="w-5 h-5 animate-pulse" /> : meta.icon}
                  <span className="text-[9px] font-semibold">{busy ? 'प्रक्रिया…' : 'अपलोड'}</span>
                </button>
              )}

              <span className="text-[10px] font-semibold text-slate-600 text-center leading-tight">{meta.label}</span>

              {img && (
                <>
                  <span className="absolute top-1 right-1 bg-emerald-500 text-white rounded-full p-0.5">
                    <CheckCircle2 className="w-3 h-3" />
                  </span>
                  <button
                    type="button"
                    onClick={() => removeDoc(meta.key)}
                    className="absolute bottom-1 right-1 bg-rose-100 hover:bg-rose-200 text-rose-600 rounded-full p-0.5"
                    title="काढून टाका"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              )}

              {img && preview === meta.key && (
                <div className="absolute inset-0 z-10 rounded-xl overflow-hidden border-2 border-orange-500 bg-white">
                  <img src={img} alt={`${meta.label} पूर्ण आकार`} className="w-full h-full object-contain" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {error && <p className="text-[11px] font-semibold text-rose-600">{error}</p>}
      {!error && <p className="text-[10px] text-slate-400">फोटो आपोआप लहान (compress) होतो — गोपनीयता व जगावेगासाठी कागदपत्रे फक्त मंडळ प्रशासनापर्यंत मर्यादित.</p>}
    </div>
  );
};
