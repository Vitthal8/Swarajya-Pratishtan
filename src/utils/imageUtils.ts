/**
 * Client-side image compression for member KYC documents (profile photo,
 * Aadhaar, PAN card). Firestore single-document limit is ~1 MiB, so raw
 * phone-camera photos (3–8 MB Base64) must NEVER be stored directly.
 * We downscale + re-encode to JPEG data-URLs that comfortably fit.
 */

export interface CompressOptions {
  /** Maximum width/height in pixels; aspect ratio preserved. */
  maxSize?: number;
  /** JPEG quality 0..1. */
  quality?: number;
}

const MAX_SOURCE_BYTES = 12 * 1024 * 1024; // refuse absurdly large files early

/**
 * Reads an image File and returns a compressed JPEG data URL.
 * - profile photos: pass { maxSize: 512 }
 * - documents (Aadhaar/PAN): pass { maxSize: 1024 }
 */
export function compressImageToDataUrl(file: File, opts: CompressOptions = {}): Promise<string> {
  const { maxSize = 1024, quality = 0.72 } = opts;

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('फक्त इमेज फाइल (JPG/PNG) निवडा.'));
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      reject(new Error('फाइल खूप मोठी आहे (कमाल १२ MB).'));
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas support unavailable.');
        // White background so transparent PNGs don't turn black on JPEG encode.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        // If still too big for a Firestore doc alongside other fields, shrink further.
        if (dataUrl.length > 900_000) {
          dataUrl = canvas.toDataURL('image/jpeg', Math.max(0.4, quality - 0.2));
        }
        resolve(dataUrl);
      } catch (e) {
        reject(e instanceof Error ? e : new Error('प्रतिमा प्रक्रियेत त्रुटी.'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('प्रतिमा लोड होऊ शकली नाही. दुसरी फाइल निवडा.'));
    };
    img.src = url;
  });
}
