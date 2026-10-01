import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { createHash, randomBytes, scrypt as nodeScrypt } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(nodeScrypt);

function adminApp() {
  if (getApps().length) return getApps()[0];

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not configured');
  }

  const serviceAccount = JSON.parse(raw);
  return initializeApp({ credential: cert(serviceAccount) });
}

export const adminAuth = () => getAuth(adminApp());
export const adminDb = () => getFirestore(adminApp());

export type Role = 'admin' | 'president' | 'treasurer' | 'secretary' | 'member';

export function normalizePhone(value: unknown): string {
  return String(value ?? '').replace(/\D/g, '').slice(-10);
}

export function validateInput(body: any) {
  const name = String(body?.name ?? '').trim();
  const phone = normalizePhone(body?.phone);
  const pin = String(body?.pin ?? '').trim();

  if (name.length < 2) throw new Error('कृपया पूर्ण नाव प्रविष्ट करा.');
  if (phone.length !== 10) throw new Error('कृपया १० अंकी वैध मोबाईल नंबर प्रविष्ट करा.');
  if (!/^\d{4,8}$/.test(pin)) throw new Error('सुरक्षा पिन ४ ते ८ अंकांचा असावा.');

  return { name, phone, pin };
}

export async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scrypt(pin, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyPin(pin: string, stored: string): Promise<boolean> {
  const parts = String(stored ?? '').split('$');
  if (parts.length === 3 && parts[0] === 'scrypt') {
    const derived = (await scrypt(pin, parts[1], 64)) as Buffer;
    return derived.toString('hex') === parts[2];
  }

  // Backward compatibility for existing accounts created by the old browser
  // implementation. These hashes are upgraded to scrypt after a successful login.
  const legacy = String(stored ?? '').split(':');
  if (legacy.length === 2) {
    const digest = createHash('sha256').update(pin + legacy[1]).digest('hex');
    return digest === legacy[0];
  }

  return false;
}

export async function getOrCreateAuthUser(phone: string, displayName: string) {
  const phoneNumber = `+91${phone}`;
  try {
    return await adminAuth().getUserByPhoneNumber(phoneNumber);
  } catch (error: any) {
    if (error?.code !== 'auth/user-not-found') throw error;
    return await adminAuth().createUser({ phoneNumber, displayName });
  }
}

export async function issueToken(uid: string, role: Role) {
  await adminAuth().setCustomUserClaims(uid, { role });
  return adminAuth().createCustomToken(uid, { role });
}

export function publicProfile(data: any, uid: string): Record<string, unknown> {
  return {
    id: uid,
    name: String(data?.name ?? ''),
    phone: normalizePhone(data?.phone),
    role: (data?.role ?? 'member') as Role,
    createdAt: String(data?.createdAt ?? new Date().toISOString()),
    ...(data?.photo ? { photo: data.photo } : {}),
    pin: '',
  };
}
