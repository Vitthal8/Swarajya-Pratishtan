/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { MembersView } from './components/MembersView';
import { LedgerView } from './components/LedgerView';
import { ReceiptsView } from './components/ReceiptsView';
import { ReportsView } from './components/ReportsView';
import { AddTransactionModal } from './components/AddTransactionModal';
import { AddMemberModal } from './components/AddMemberModal';
import { ReceiptModal } from './components/ReceiptModal';
import { SettingsModal } from './components/SettingsModal';
import { AuthModal } from './components/AuthModal';

const MainContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'members' && <MembersView />}
        {activeTab === 'ledger' && <LedgerView />}
        {activeTab === 'receipts' && <ReceiptsView />}
        {activeTab === 'reports' && <ReportsView />}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
        <Navbar />
        
        <div className="flex-1 flex flex-col md:flex-row">
          <Sidebar />
          <MainContent />
        </div>

        {/* Global Modals */}
        <AddTransactionModal />
        <AddMemberModal />
        <ReceiptModal />
        <SettingsModal />
        <AuthModal />
      </div>
    </AppProvider>
  );
}
