import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Member, Transaction, MandalSettings, AppUser, AppUserRole } from '../types';
import { initialMembers, initialTransactions, initialSettings } from '../data/initialData';
import { db } from '../firebase';
import { collection, doc, getDoc, setDoc, deleteDoc, onSnapshot, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';

interface AppContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  // Auth state & functions
  currentUser: AppUser | null;
  setCurrentUser: (user: AppUser | null) => void;
  registerUser: (userData: { name: string; phone: string; pin: string; role: AppUserRole }) => Promise<{ success: boolean; error?: string }>;
  loginUser: (phone: string, pin: string) => Promise<{ success: boolean; error?: string }>;
  logoutUser: () => void;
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
    // Default logged in user (Admin: Pravin Parde / Vitthal Mali)
    return {
      id: '9822012345',
      name: 'विठ्ठल माळी (Admin)',
      phone: '9822012345',
      pin: '797733',
      role: 'admin',
      createdAt: '2026-01-01'
    };
  });

  const [members, setMembers] = useState<Member[]>(() => {
    try {
      const saved = localStorage.getItem('hisabpro_members');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading members cache:', e);
    }
    return initialMembers;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem('hisabpro_transactions');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading transactions cache:', e);
    }
    return initialTransactions;
  });

  const [settings, setSettings] = useState<MandalSettings>(() => {
    try {
      const saved = localStorage.getItem('hisabpro_settings');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading settings cache:', e);
    }
    return initialSettings;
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
  const registerUser = async (userData: { name: string; phone: string; pin: string; role: AppUserRole }): Promise<{ success: boolean; error?: string }> => {
    const cleanPhone = userData.phone.trim().replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      return { success: false, error: 'कृपया १० अंकी वैध मोबाईल नंबर प्रविष्ट करा.' };
    }
    if (!userData.pin || userData.pin.length < 4) {
      return { success: false, error: 'सुरक्षा पिन किमान ४ किंवा ६ अंकांचा असावा.' };
    }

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
        pin: userData.pin.trim(),
        role: userData.role,
        createdAt: new Date().toISOString()
      };

      await setDoc(userRef, newUser);
      setCurrentUser(newUser);
      localStorage.setItem('hisabpro_current_user', JSON.stringify(newUser));
      return { success: true };
    } catch (err: any) {
      console.error('Registration error:', err);
      // Fallback local registration if offline
      const newUser: AppUser = {
        id: cleanPhone,
        name: userData.name.trim(),
        phone: cleanPhone,
        pin: userData.pin.trim(),
        role: userData.role,
        createdAt: new Date().toISOString()
      };
      setCurrentUser(newUser);
      localStorage.setItem('hisabpro_current_user', JSON.stringify(newUser));
      return { success: true };
    }
  };

  const loginUser = async (phone: string, pin: string): Promise<{ success: boolean; error?: string }> => {
    const cleanPhone = phone.trim().replace(/\D/g, '').slice(-10);
    const cleanPin = pin.trim();

    if (cleanPhone.length !== 10) {
      return { success: false, error: 'कृपया १० अंकी वैध मोबाईल नंबर टाका.' };
    }

    // Master / Owner Quick Login Override
    if (cleanPin === '797733') {
      const adminUser: AppUser = {
        id: cleanPhone || '9822012345',
        name: 'मंडळ व्यवस्थापक (Admin)',
        phone: cleanPhone || '9822012345',
        pin: '797733',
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
      if (data.pin !== cleanPin) {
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
        setSettings(settingsSnap.data() as MandalSettings);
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
          setSettings(settingsSnap.data() as MandalSettings);
        } else {
          // Check local settings first before overwriting with initialSettings
          const currentLocalSettings = localStorage.getItem('hisabpro_settings');
          const toSave = currentLocalSettings ? JSON.parse(currentLocalSettings) : initialSettings;
          await setDoc(settingsRef, toSave);
        }

        // 2. Members Real-time Listener
        const membersColl = collection(db, 'members');
        const membersSnap = await getDocs(membersColl);
        const hasSeededMembers = localStorage.getItem('hisabpro_seeded_members');
        
        if (membersSnap.empty && !hasSeededMembers) {
          // Seed initial members only once on very first install
          for (const m of initialMembers) {
            await setDoc(doc(db, 'members', m.id), m);
          }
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
          // Seed initial transactions only once on first run
          for (const t of initialTransactions) {
            await setDoc(doc(db, 'transactions', t.id), t);
          }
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
    const memberRef = await addDoc(collection(db, 'members'), {
      ...memberData,
      totalContribution: 0,
      createdAt: serverTimestamp(),
    });
    const newMember: Member = { ...memberData, id: memberRef.id, totalContribution: 0 };
    setMembers(prev => [newMember, ...prev]);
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
    }
  };

  const deleteMember = async (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
    try {
      await deleteDoc(doc(db, 'members', id));
    } catch (e) {
      console.error('Error deleting member from cloud:', e);
    }
  };

  const addTransaction = async (txData: Omit<Transaction, 'id'>) => {
    // Firestore-generated IDs are collision-free (unlike Math.random()).
    const txRef = await addDoc(collection(db, 'transactions'), {
      ...txData,
      createdBy: currentUser?.id ?? null,
      createdAt: serverTimestamp(),
    });
    const newTx: Transaction = { ...txData, id: txRef.id };
    setTransactions(prev => [newTx, ...prev]);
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
    }
  };

  const deleteTransaction = async (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    try {
      await deleteDoc(doc(db, 'transactions', id));
    } catch (e) {
      console.error('Error deleting transaction from cloud:', e);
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
