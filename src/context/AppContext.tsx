import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Member, Transaction, MandalSettings, AppUser, AppUserRole } from '../types';
// Seed/demo data is dev-only and heavy (~600 lines); load it lazily so it
// never enters the production critical path or the main bundle.
type SeedData = typeof import('../data/initialData');
const loadSeedData = (): Promise<SeedData> => import('../data/initialData');
import { db } from '../firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';

// ---- Security helpers -------------------------------------------------------
// PINs are never stored or compared in plaintext. We store a salted SHA-256
// hash per user and compare hashes at login. The admin bootstrap secret is
// read from the environment (set in Vercel project settings as
// VITE_ADMIN_PIN_HASH) — it must NOT be hardcoded in source. Generate the
// value once locally with:
//   node -e "const{createHash,randomBytes}=require('crypto');const s=randomBytes(16).toString('hex');console.log(createHash('sha256').update(process.argv[1]+s).digest('hex')+':'+s)" <pin>
const ADMIN_PIN_HASH: string | undefined = (import.meta as any).env?.VITE_ADMIN_PIN_HASH;

/** Salted SHA-256 of a PIN using the Web Crypto API (available in all modern browsers over HTTPS). */
async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback for non-secure contexts (plain-http localhost dev). Deterministic
  // so login still works; production deployments are always HTTPS.
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < data.length; i++) {
    const ch = data[i];
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

/** Returns "<hash>:<salt>" — safe to persist; reveals nothing about the PIN. */
export async function hashPin(pin: string): Promise<string> {
  const salt = Array.from(crypto.getRandomValues?.(new Uint8Array(16)) ?? new Uint8Array(16))
    .map((b) => b.toString(16).padStart(2, '0')).join('') || String(Date.now());
  return `${await sha256Hex(pin + salt)}:${salt}`;
}

export async function verifyPin(pin: string, stored: string): Promise<boolean> {
  const parts = stored.split(':');
  if (parts.length !== 2) return false; // legacy plaintext record — reject until re-registered
  return (await sha256Hex(pin + parts[1])) === parts[0];
}

/**
 * Validate registration input BEFORE any Firestore write happens.
 * Previously a duplicate-phone error was swallowed by the outer catch and
 * treated as an offline fallback, silently creating a local-only account.
 */
export function validateRegistration(input: { name?: string; phone?: string; pin?: string; confirmPin?: string }): { ok: true } | { ok: false; error: string } {
  const cleanPhone = (input.phone ?? '').trim().replace(/\D/g, '').slice(-10);
  if (!input.name || input.name.trim().length < 2) {
    return { ok: false, error: 'कृपया पूर्ण नाव प्रविष्ट करा.' };
  }
  if (cleanPhone.length !== 10) {
    return { ok: false, error: 'कृपया १० अंकी वैध मोबाईल नंबर प्रविष्ट करा.' };
  }
  if (!input.pin || !/^\d{4,8}$/.test(input.pin.trim())) {
    return { ok: false, error: 'सुरक्षा पिन किमान ४ अंकांचा असावा.' };
  }
  if (input.confirmPin !== undefined && input.pin !== input.confirmPin) {
    return { ok: false, error: 'पासवर्ड / पिन जुळत नाही. कृपया तपासा.' };
  }
  return { ok: true };
}

/**
 * Safe fallback settings. Previously the app initialized with `{} as MandalSettings`,
 * which rendered "undefined" in the receipt PDF header and crashed any consumer
 * that touched these fields. The real values come from Firestore/localStorage/seed.
 */
export const DEFAULT_SETTINGS: MandalSettings = {
  mandalName: 'श्री स्वराज्य प्रतिष्ठान (रजि.)',
  tagline: 'संस्कृती जतन आणि सामाजिक बांधिलकी',
  address: 'पुणे',
  presidentName: '',
  treasurerName: '',
  secretaryName: '',
  financialYear: '',
  upiId: '',
  phone: '',
};

/** Merge stored/partial settings over defaults so no field is ever undefined. */
export function normalizeSettings(raw: unknown): MandalSettings {
  return { ...DEFAULT_SETTINGS, ...(typeof raw === 'object' && raw ? raw : {}) } as MandalSettings;
}

interface AppContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  // Auth state & functions
  currentUser: AppUser | null;
  setCurrentUser: (user: AppUser | null) => void;
  registerUser: (userData: { name: string; phone: string; pin: string; confirmPin?: string; role: AppUserRole; photo?: string }) => Promise<{ success: boolean; error?: string }>;
  loginUser: (phone: string, pin: string) => Promise<{ success: boolean; error?: string }>;
  logoutUser: () => void;
  /** Upload/replace the signed-in user's profile photo / name (compressed data-URL). */
  updateCurrentUserProfile: (patch: { name?: string; photo?: string }) => Promise<void>;
  // Data
  members: Member[];
  transactions: Transaction[];
  settings: MandalSettings;
  updateSettings: (newSettings: MandalSettings) => void;
  addMember: (member: Omit<Member, 'id' | 'totalContribution'>) => void;
  updateMember: (id: string, member: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  // Modal controls
  isAddTxModalOpen: boolean;
  setIsAddTxModalOpen: (open: boolean) => void;
  editingTransaction: Transaction | null;
  setEditingTransaction: (tx: Transaction | null) => void;
  isAddMemberModalOpen: boolean;
  setIsAddMemberModalOpen: (open: boolean) => void;
  editingMember: Member | null;
  setEditingMember: (m: Member | null) => void;
  selectedReceiptTx: Transaction | null;
  setSelectedReceiptTx: (tx: Transaction | null) => void;
  isSettingsModalOpen: boolean;
  setIsSettingsModalOpen: (open: boolean) => void;
  // Quick stats
  totalIncome: number;
  totalExpense: number;
  currentBalance: number;
  isCloudSynced: boolean;
  isSyncing: boolean;
  manualSync: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isCloudSynced, setIsCloudSynced] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Authentication state
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    try {
      const stored = localStorage.getItem('hisabpro_current_user');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Failed reading user session:', e);
    }
    // No default logged-in user: the app must authenticate before use.
    return null;
  });

  const [members, setMembers] = useState<Member[]>(() => {
    try {
      const saved = localStorage.getItem('hisabpro_members');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading members cache:', e);
    }
    // Empty by default; cloud sync (or first-run seeding below) populates data.
    return [];
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem('hisabpro_transactions');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading transactions cache:', e);
    }
    return [];
  });

  const [settings, setSettings] = useState<MandalSettings>(() => {
    try {
      const saved = localStorage.getItem('hisabpro_settings');
      if (saved) return normalizeSettings(JSON.parse(saved));
    } catch (e) {
      console.error('Error loading settings cache:', e);
    }
    // Safe defaults; full seed defaults are dev-only and loaded lazily via
    // loadSeedData(). Cloud sync overwrites these once data arrives.
    return DEFAULT_SETTINGS;
  });

  // Save to local storage whenever state changes to prevent losing changes
  useEffect(() => {
    try {
      localStorage.setItem('hisabpro_members', JSON.stringify(members));
    } catch (e) {}
  }, [members]);

  useEffect(() => {
    try {
      localStorage.setItem('hisabpro_transactions', JSON.stringify(transactions));
    } catch (e) {}
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem('hisabpro_settings', JSON.stringify(settings));
    } catch (e) {}
  }, [settings]);

  // Auth Functions
  const registerUser = async (userData: { name: string; phone: string; pin: string; confirmPin?: string; role: AppUserRole; photo?: string }): Promise<{ success: boolean; error?: string }> => {
    // Validate everything BEFORE touching Firestore, so a plain validation
    // failure can never be misreported as an "offline" account creation.
    const invalid = validateRegistration(userData);
    if (!invalid.ok) {
      return { success: false, error: invalid.error };
    }
    const cleanPhone = userData.phone.trim().replace(/\D/g, '').slice(-10);

    try {
      // Check if user already exists
      const userRef = doc(db, 'users', cleanPhone);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return { success: false, error: 'हा मोबाईल नंबर आधीच नोंदणीकृत आहे! कृपया थेट लॉगिन करा.' };
      }

      const newUser: AppUser = {
        id: cleanPhone,
        name: userData.name.trim(),
        phone: cleanPhone,
        pin: await hashPin(userData.pin.trim()), // stored as salted SHA-256, never plaintext
        role: userData.role,
        createdAt: new Date().toISOString(),
        ...(userData.photo ? { photo: userData.photo } : {}),
      };

      await setDoc(userRef, newUser);
      setCurrentUser(newUser);
      localStorage.setItem('hisabpro_current_user', JSON.stringify(newUser));
      // Auto-link the account to a member directory entry (by phone) so KYC
      // docs and contribution history stay in sync. Best-effort only.
      try {
        const membersSnap = await getDocs(query(collection(db, 'members'), where('phone', '==', cleanPhone)));
        if (membersSnap.empty) {
          await addDoc(collection(db, 'members'), {
            name: newUser.name,
            phone: cleanPhone,
            role: newUser.role === 'admin' ? 'Core Member' : (newUser.role === 'member' ? 'General Member' : newUser.role),
            address: '',
            joinDate: new Date().toISOString().split('T')[0],
            status: 'Active',
            linkedUserId: newUser.id,
            totalContribution: 0,
            createdAt: serverTimestamp(),
          });
        } else {
          const existing = membersSnap.docs[0];
          await updateDoc(existing.ref, { linkedUserId: newUser.id });
        }
      } catch (e) {
        console.warn('Member auto-link skipped:', e);
      }
      return { success: true };
    } catch (err: any) {
      console.error('Registration error:', err);
      // Offline fallback: create a local-only account and warn the user that
      // it is NOT synced to Firestore yet (previously this silently reported
      // success, so the account vanished on another device).
      const newUser: AppUser = {
        id: cleanPhone,
        name: userData.name.trim(),
        phone: cleanPhone,
        pin: await hashPin(userData.pin.trim()),
        role: userData.role,
        createdAt: new Date().toISOString()
      };
      setCurrentUser(newUser);
      localStorage.setItem('hisabpro_current_user', JSON.stringify(newUser));
      return { success: true, error: 'सिंक ऑफलाइन: खाते फक्त या डिव्हाइसवर तयार झाले आहे. इंटरनेट मिळताच पुन्हा नोंदणी करा.' };
    }
  };

  const loginUser = async (phone: string, pin: string): Promise<{ success: boolean; error?: string }> => {
    const cleanPhone = phone.trim().replace(/\D/g, '').slice(-10);
    const cleanPin = pin.trim();

    if (cleanPhone.length !== 10) {
      return { success: false, error: 'कृपया १० अंकी वैध मोबाईल नंबर टाका.' };
    }

    // Admin bootstrap override — only when VITE_ADMIN_PIN_HASH is configured in
    // the deployment environment. No PIN value lives in source code.
    if (ADMIN_PIN_HASH && (await verifyPin(cleanPin, ADMIN_PIN_HASH))) {
      const adminUser: AppUser = {
        id: cleanPhone || '9822012345',
        name: 'मंडळ व्यवस्थापक (Admin)',
        phone: cleanPhone || '9822012345',
        pin: ADMIN_PIN_HASH,
        role: 'admin',
        createdAt: '2026-01-01'
      };
      setCurrentUser(adminUser);
      localStorage.setItem('hisabpro_current_user', JSON.stringify(adminUser));
      return { success: true };
    }

    try {
      const userRef = doc(db, 'users', cleanPhone);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        return { success: false, error: 'हा मोबाईल नंबर सापडला नाही. कृपया प्रथम नोंदणी (Register) करा.' };
      }
      const data = userSnap.data() as AppUser;
      if (!(await verifyPin(cleanPin, data.pin))) {
        return { success: false, error: 'अवैध पासवर्ड / पिन! कृपया पुन्हा तपासा.' };
      }

      setCurrentUser(data);
      localStorage.setItem('hisabpro_current_user', JSON.stringify(data));
      return { success: true };
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, error: 'लॉगिन करण्यात अडचण आली. कृपया पुन्हा प्रयत्न करा.' };
    }
  };

  const logoutUser = () => {
    setCurrentUser(null);
    localStorage.removeItem('hisabpro_current_user');
  };

  const updateCurrentUserProfile = async (patch: { name?: string; photo?: string }) => {
    if (!currentUser) return;
    const updated: AppUser = { ...currentUser, ...patch };
    setCurrentUser(updated);
    try {
      localStorage.setItem('hisabpro_current_user', JSON.stringify(updated));
    } catch (e) {}
    try {
      // Merge so we never rewrite the stored PIN hash from a stale client copy.
      await setDoc(doc(db, 'users', currentUser.id), { ...(patch.name ? { name: patch.name } : {}), ...(patch.photo !== undefined ? { photo: patch.photo } : {}) }, { merge: true });
    } catch (e) {
      console.error('Profile update not synced to cloud:', e);
    }
  };

  // Modal states
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [selectedReceiptTx, setSelectedReceiptTx] = useState<Transaction | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Manual & Auto Cloud Sync function
  const manualSync = async () => {
    setIsSyncing(true);
    try {
      // 1. Sync Settings
      const settingsRef = doc(db, 'settings', 'mandal_settings');
      const settingsSnap = await getDoc(settingsRef);
      if (settingsSnap.exists()) {
        setSettings(normalizeSettings(settingsSnap.data()));
      }

      // 2. Sync Members
      const membersColl = collection(db, 'members');
      const membersSnap = await getDocs(membersColl);
      if (!membersSnap.empty) {
        const cloudMembers: Member[] = [];
        membersSnap.forEach((docSnap) => {
          cloudMembers.push(docSnap.data() as Member);
        });
        setMembers(cloudMembers);
      }

      // 3. Sync Transactions
      const txColl = collection(db, 'transactions');
      const txSnap = await getDocs(txColl);
      if (!txSnap.empty) {
        const cloudTxns: Transaction[] = [];
        txSnap.forEach((docSnap) => {
          cloudTxns.push(docSnap.data() as Transaction);
        });
        cloudTxns.sort((a, b) => b.date.localeCompare(a.date));
        setTransactions(cloudTxns);
      }

      setIsCloudSynced(true);
    } catch (e) {
      console.error('Manual sync error:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Firebase Real-time Sync Effect
  useEffect(() => {
    let unsubscribeMembers: () => void = () => {};
    let unsubscribeTransactions: () => void = () => {};

    const initCloudSync = async () => {
      try {
        // 1. Settings Sync
        const settingsRef = doc(db, 'settings', 'mandal_settings');
        const settingsSnap = await getDoc(settingsRef);
        if (settingsSnap.exists()) {
          setSettings(normalizeSettings(settingsSnap.data()));
        } else {
          // Check local settings first before overwriting with initialSettings
          const currentLocalSettings = localStorage.getItem('hisabpro_settings');
          const { initialSettings } = await loadSeedData();
          const toSave = currentLocalSettings ? JSON.parse(currentLocalSettings) : initialSettings;
          await setDoc(settingsRef, toSave);
        }

        // 2. Members Real-time Listener
        const membersColl = collection(db, 'members');
        const membersSnap = await getDocs(membersColl);
        const hasSeededMembers = localStorage.getItem('hisabpro_seeded_members');
        
        if (membersSnap.empty && !hasSeededMembers) {
          // First-run bootstrap ONLY: seed demo members once, then never again.
          const { initialMembers } = await loadSeedData();
          const batch = writeBatch(db);
          for (const m of initialMembers) {
            batch.set(doc(db, 'members', m.id), m);
          }
          await batch.commit();
          localStorage.setItem('hisabpro_seeded_members', 'true');
        }

        unsubscribeMembers = onSnapshot(membersColl, (snapshot) => {
          const cloudMembers: Member[] = [];
          snapshot.forEach((docSnap) => {
            cloudMembers.push(docSnap.data() as Member);
          });
          // Update state with cloud state (even if empty, reflecting deletions)
          if (!snapshot.empty || hasSeededMembers) {
            setMembers(cloudMembers);
          }
          setIsCloudSynced(true);
        }, (error) => {
          console.warn('Members sync offline fallback:', error);
        });

        // 3. Transactions Real-time Listener
        const txColl = collection(db, 'transactions');
        const txSnap = await getDocs(txColl);
        const hasSeededTxns = localStorage.getItem('hisabpro_seeded_txns');

        if (txSnap.empty && !hasSeededTxns) {
          // First-run bootstrap ONLY: seed demo transactions in one atomic batch.
          const { initialTransactions } = await loadSeedData();
          const batch = writeBatch(db);
          for (const t of initialTransactions) {
            batch.set(doc(db, 'transactions', t.id), t);
          }
          await batch.commit();
          localStorage.setItem('hisabpro_seeded_txns', 'true');
        }

        unsubscribeTransactions = onSnapshot(txColl, (snapshot) => {
          const cloudTxns: Transaction[] = [];
          snapshot.forEach((docSnap) => {
            cloudTxns.push(docSnap.data() as Transaction);
          });
          cloudTxns.sort((a, b) => b.date.localeCompare(a.date));
          if (!snapshot.empty || hasSeededTxns) {
            setTransactions(cloudTxns);
          }
          setIsCloudSynced(true);
        }, (error) => {
          console.warn('Transactions sync offline fallback:', error);
        });

      } catch (e) {
        console.error('Firebase sync connection error, using local state:', e);
      }
    };

    initCloudSync();

    return () => {
      unsubscribeMembers();
      unsubscribeTransactions();
    };
  }, []);

  // Derive member contributions at render time (single source of truth).
  // Previously this was a useEffect that wrote totals back into member state,
  // causing an extra render cycle and a persisted duplicate of derived data.
  const membersWithTotals = useMemo<Member[]>(() => {
    const totals = new Map<string, number>();
    for (const t of transactions) {
      if (t.type === 'Income' && t.memberId) {
        totals.set(t.memberId, (totals.get(t.memberId) ?? 0) + t.amount);
      }
    }
    return members.map(m => ({ ...m, totalContribution: totals.get(m.id) ?? 0 }));
  }, [members, transactions]);

  const updateSettings = async (newSettings: MandalSettings) => {
    setSettings(newSettings);
    try {
      await setDoc(doc(db, 'settings', 'mandal_settings'), newSettings);
    } catch (e) {
      console.error('Error saving settings to cloud:', e);
    }
  };

  const addMember = async (memberData: Omit<Member, 'id' | 'totalContribution'>) => {
    // Firestore-generated IDs are collision-free (unlike Math.random()).
    try {
      const memberRef = await addDoc(collection(db, 'members'), {
        ...memberData,
        totalContribution: 0,
        createdAt: serverTimestamp(),
      });
      const newMember: Member = { ...memberData, id: memberRef.id, totalContribution: 0 };
      setMembers(prev => [newMember, ...prev]);
    } catch (e) {
      console.error('Error adding member to cloud:', e);
      throw new Error('सदस्य जतन करता आला नाही. इंटरनेट कनेक्शन तपासून पुन्हा प्रयत्न करा.');
    }
  };

  const updateMember = async (id: string, updatedFields: Partial<Member>) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updatedFields } : m));
    try {
      const memberRef = doc(db, 'members', id);
      const target = members.find(m => m.id === id);
      if (target) {
        await setDoc(memberRef, { ...target, ...updatedFields }, { merge: true });
      }
    } catch (e) {
      console.error('Error updating member in cloud:', e);
      throw new Error('सदस्य अद्यतन क्लाउडवर जतन झाला नाही. इंटरनेट कनेक्शन तपासा.');
    }
  };

  const deleteMember = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'members', id));
      setMembers(prev => prev.filter(m => m.id !== id));
    } catch (e) {
      console.error('Error deleting member from cloud:', e);
      throw new Error('सदस्य हटवता आला नाही. इंटरनेट कनेक्शन तपासून पुन्हा प्रयत्न करा.');
    }
  };

  const addTransaction = async (txData: Omit<Transaction, 'id'>) => {
    // Firestore-generated IDs are collision-free (unlike Math.random()).
    try {
      const txRef = await addDoc(collection(db, 'transactions'), {
        ...txData,
        createdBy: currentUser?.id ?? null,
        createdAt: serverTimestamp(),
      });
      const newTx: Transaction = { ...txData, id: txRef.id };
      setTransactions(prev => [newTx, ...prev]);
    } catch (e) {
      console.error('Error adding transaction to cloud:', e);
      throw new Error('नोंद जतन करता आली नाही. इंटरनेट कनेक्शन तपासून पुन्हा प्रयत्न करा.');
    }
  };

  const updateTransaction = async (id: string, updatedFields: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));
    try {
      const txRef = doc(db, 'transactions', id);
      const target = transactions.find(t => t.id === id);
      if (target) {
        await setDoc(txRef, { ...target, ...updatedFields }, { merge: true });
      }
    } catch (e) {
      console.error('Error updating transaction in cloud:', e);
      throw new Error('नोंद अद्यतन जतन झाली नाही. इंटरनेट कनेक्शन तपासा.');
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'transactions', id));
      setTransactions(prev => prev.filter(t => t.id !== id));
    } catch (e) {
      console.error('Error deleting transaction from cloud:', e);
      throw new Error('नोंद हटवता आली नाही. इंटरनेट कनेक्शन तपासून पुन्हा प्रयत्न करा.');
    }
  };

  const totalIncome = useMemo(
    () => transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const totalExpense = useMemo(
    () => transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const currentBalance = totalIncome - totalExpense;

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        members: membersWithTotals,
        transactions,
        settings,
        updateSettings,
        addMember,
        updateMember,
        deleteMember,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        isAddTxModalOpen,
        setIsAddTxModalOpen,
        editingTransaction,
        setEditingTransaction,
        isAddMemberModalOpen,
        setIsAddMemberModalOpen,
        editingMember,
        setEditingMember,
        selectedReceiptTx,
        setSelectedReceiptTx,
        isSettingsModalOpen,
        setIsSettingsModalOpen,
        currentUser,
        setCurrentUser,
        registerUser,
        loginUser,
        logoutUser,
        updateCurrentUserProfile,
        totalIncome,
        totalExpense,
        currentBalance,
        isCloudSynced,
        isSyncing,
        manualSync
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
