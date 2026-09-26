import React, { createContext, useContext, useState, useEffect } from 'react';
import { Member, Transaction, MandalSettings } from '../types';
import { initialMembers, initialTransactions, initialSettings } from '../data/initialData';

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
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [members, setMembers] = useState<Member[]>(() => {
    const saved = localStorage.getItem('swarajya_members');
    if (!saved || saved.length < 10 || !saved.includes('प्रवीण परडे')) {
      localStorage.setItem('swarajya_members', JSON.stringify(initialMembers));
      return initialMembers;
    }
    return JSON.parse(saved);
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('swarajya_transactions');
    if (!saved || saved.length < 10 || !saved.includes('हनुमान नगर')) {
      localStorage.setItem('swarajya_transactions', JSON.stringify(initialTransactions));
      return initialTransactions;
    }
    return JSON.parse(saved);
  });

  const [settings, setSettings] = useState<MandalSettings>(() => {
    const saved = localStorage.getItem('swarajya_settings');
    if (!saved || !saved.includes('प्रवीण परडे')) {
      localStorage.setItem('swarajya_settings', JSON.stringify(initialSettings));
      return initialSettings;
    }
    return JSON.parse(saved);
  });

  // Modal states
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [selectedReceiptTx, setSelectedReceiptTx] = useState<Transaction | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('swarajya_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('swarajya_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('swarajya_settings', JSON.stringify(settings));
  }, [settings]);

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

  const updateSettings = (newSettings: MandalSettings) => {
    setSettings(newSettings);
  };

  const addMember = (memberData: Omit<Member, 'id' | 'totalContribution'>) => {
    const newId = `M-${Math.floor(100 + Math.random() * 900)}`;
    const newMember: Member = {
      ...memberData,
      id: newId,
      totalContribution: 0
    };
    setMembers(prev => [newMember, ...prev]);
  };

  const updateMember = (id: string, updatedFields: Partial<Member>) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updatedFields } : m));
  };

  const deleteMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const addTransaction = (txData: Omit<Transaction, 'id'>) => {
    const newId = `TXN-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTx: Transaction = {
      ...txData,
      id: newId
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const updateTransaction = (id: string, updatedFields: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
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
        currentBalance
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
