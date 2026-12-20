import { adminAuth, adminDb, getOrCreateAuthUser, hashPin, issueToken, normalizePhone, publicProfile, validateInput } from '../_lib/auth.js';

const failures = new Map<string, { count: number; until: number }>();

function blocked(phone: string) {
  const entry = failures.get(phone);
  if (!entry) return false;
  if (Date.now() >= entry.until) { failures.delete(phone); return false; }
  return entry.count >= 5;
}

function failed(phone: string) {
  const entry = failures.get(phone) ?? { count: 0, until: 0 };
  entry.count += 1;
  entry.until = Date.now() + (entry.count >= 5 ? 10 * 60_000 : 30_000);
  failures.set(phone, entry);
}

function success(phone: string) {
  failures.delete(phone);
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const phone = normalizePhone(req.body?.phone);
    const pin = String(req.body?.pin ?? '').trim();
    if (phone.length !== 10 || !/^\d{4,8}$/.test(pin)) {
      return res.status(400).json({ error: 'मोबाईल नंबर किंवा पिन चुकीचा आहे.' });
    }
    if (blocked(phone)) return res.status(429).json({ error: 'अनेक चुकीचे प्रयत्न झाले. १० मिनिटांनी पुन्हा प्रयत्न करा.' });

    const db = adminDb();
    let profileRef = db.collection('users').doc(phone);
    let profileSnap = await profileRef.get();

    // New schema: users/{firebaseUid}
    if (!profileSnap.exists) {
      const byPhone = await db.collection('users').where('phone', '==', phone).limit(1).get();
      if (!byPhone.empty) {
        profileRef = byPhone.docs[0].ref;
        profileSnap = byPhone.docs[0];
      }
    }

    if (!profileSnap.exists) {
      failed(phone);
      return res.status(401).json({ error: 'हा मोबाईल नंबर सापडला नाही. कृपया प्रथम नोंदणी करा.' });
    }

    const data = profileSnap.data() || {};
    const storedHash = String(data.pinHash ?? data.pin ?? '');
    const valid = await (await import('../_lib/auth')).verifyPin(pin, storedHash);
    if (!valid) {
      failed(phone);
      return res.status(401).json({ error: 'अवैध पिन! कृपया पुन्हा तपासा.' });
    }

    const legacy = profileRef.id === phone;
    const user = await getOrCreateAuthUser(phone, String(data.name ?? 'Swarajya Pratishtan Member'));
    const role = (data.role ?? 'member') as any;

    // Upgrade legacy phone-keyed records to UID-keyed records and replace the
    // browser SHA-256 PIN hash with a server-only scrypt hash.
    const upgraded = {
      name: String(data.name ?? ''),
      phone,
      role,
      pinHash: storedHash.startsWith('scrypt$') ? storedHash : await hashPin(pin),
      createdAt: String(data.createdAt ?? new Date().toISOString()),
      ...(data.photo ? { photo: data.photo } : {}),
    };
    await db.collection('users').doc(user.uid).set(upgraded, { merge: true });
    if (legacy && user.uid !== phone) await profileRef.delete();

    success(phone);
    const token = await issueToken(user.uid, role);
    return res.status(200).json({ token, user: publicProfile(upgraded, user.uid) });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'लॉगिन करण्यात अडचण आली. कृपया पुन्हा प्रयत्न करा.' });
  }
}
