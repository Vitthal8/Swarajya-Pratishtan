import React, { createContext, useContext, useState, useEffect } from 'react';
import { Member, Transaction, MandalSettings } from '../types';
import { initialMembers, initialTransactions, initialSettings } from '../data/initialData';
import { db } from '../firebase';
import { collection, doc, getDoc, setDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore';

interface AppContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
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

  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [settings, setSettings] = useState<MandalSettings>(initialSettings);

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
          await setDoc(settingsRef, initialSettings);
        }

        // 2. Members Real-time Listener
        const membersColl = collection(db, 'members');
        const membersSnap = await getDocs(membersColl);
        if (membersSnap.empty) {
          // Seed initial members
          for (const m of initialMembers) {
            await setDoc(doc(db, 'members', m.id), m);
          }
        }

        unsubscribeMembers = onSnapshot(membersColl, (snapshot) => {
          const cloudMembers: Member[] = [];
          snapshot.forEach((docSnap) => {
            cloudMembers.push(docSnap.data() as Member);
          });
          if (cloudMembers.length > 0) {
            setMembers(cloudMembers);
          }
          setIsCloudSynced(true);
        }, (error) => {
          console.warn('Members sync offline fallback:', error);
        });

        // 3. Transactions Real-time Listener
        const txColl = collection(db, 'transactions');
        const txSnap = await getDocs(txColl);
        if (txSnap.empty) {
          // Seed initial transactions
          for (const t of initialTransactions) {
            await setDoc(doc(db, 'transactions', t.id), t);
          }
        }

        unsubscribeTransactions = onSnapshot(txColl, (snapshot) => {
          const cloudTxns: Transaction[] = [];
          snapshot.forEach((docSnap) => {
            cloudTxns.push(docSnap.data() as Transaction);
          });
          if (cloudTxns.length > 0) {
            // Sort by date descending or ID
            cloudTxns.sort((a, b) => b.date.localeCompare(a.date));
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

  // Recalculate member contributions whenever transactions change
  useEffect(() => {
    setMembers(prevMembers => 
      prevMembers.map(member => {
        const memberTxns = transactions.filter(t => t.memberId === member.id && t.type === 'Income');
        const total = memberTxns.reduce((sum, t) => sum + t.amount, 0);
        return { ...member, totalContribution: total };
      })
    );
  }, [transactions]);

  const updateSettings = async (newSettings: MandalSettings) => {
    setSettings(newSettings);
    try {
      await setDoc(doc(db, 'settings', 'mandal_settings'), newSettings);
    } catch (e) {
      console.error('Error saving settings to cloud:', e);
    }
  };

  const addMember = async (memberData: Omit<Member, 'id' | 'totalContribution'>) => {
    const newId = `M-${Math.floor(100 + Math.random() * 900)}`;
    const newMember: Member = {
      ...memberData,
      id: newId,
      totalContribution: 0
    };
    setMembers(prev => [newMember, ...prev]);
    try {
      await setDoc(doc(db, 'members', newId), newMember);
    } catch (e) {
      console.error('Error adding member to cloud:', e);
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
    const newId = `TXN-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTx: Transaction = {
      ...txData,
      id: newId
    };
    setTransactions(prev => [newTx, ...prev]);
    try {
      await setDoc(doc(db, 'transactions', newId), newTx);
    } catch (e) {
      console.error('Error adding transaction to cloud:', e);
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

  const totalIncome = transactions
    .filter(t => t.type === 'Income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const currentBalance = totalIncome - totalExpense;

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        members,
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
