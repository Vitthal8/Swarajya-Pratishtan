import { getAuth as getClientAuth } from 'firebase-admin/auth';
import { adminAuth, adminDb, getOrCreateAuthUser, hashPin, issueToken, normalizePhone, publicProfile, validateInput, Role } from '../_lib/auth';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { name, phone, pin } = validateInput(req.body);
    const db = adminDb();

    // Existing UID-based account.
    const existing = await db.collection('users').where('phone', '==', phone).limit(1).get();
    if (!existing.empty) {
      return res.status(409).json({ error: 'हा मोबाईल नंबर आधीच नोंदणीकृत आहे! कृपया लॉगिन करा.' });
    }

    // Migrate the old phone-keyed document if it exists.
    const legacyRef = db.collection('users').doc(phone);
    const legacySnap = await legacyRef.get();
    if (legacySnap.exists) {
      return res.status(409).json({ error: 'हा मोबाईल नंबर आधीच नोंदणीकृत आहे! कृपया लॉगिन करा.' });
    }

    const user = await getOrCreateAuthUser(phone, name);
    const configuredBootstrapPhone = normalizePhone(process.env.BOOTSTRAP_ADMIN_PHONE);
    const role: Role = configuredBootstrapPhone && configuredBootstrapPhone === phone ? 'admin' : 'member';

    const profile = {
      name,
      phone,
      role,
      pinHash: await hashPin(pin),
      createdAt: new Date().toISOString(),
    };

    await db.collection('users').doc(user.uid).set(profile);
    const token = await issueToken(user.uid, role);

    return res.status(200).json({ token, user: publicProfile(profile, user.uid) });
  } catch (error: any) {
    console.error('Registration error:', error);
    return res.status(400).json({ error: error?.message || 'नोंदणी अयशस्वी झाली.' });
  }
}
