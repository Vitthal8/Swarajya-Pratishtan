/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';

// Route/modal-level code splitting: views and modals are only fetched when
// actually needed, keeping the initial JS bundle small.
const Dashboard = lazy(() => import('./components/Dashboard').then(m => ({ default: m.Dashboard })));
const MembersView = lazy(() => import('./components/MembersView').then(m => ({ default: m.MembersView })));
const LedgerView = lazy(() => import('./components/LedgerView').then(m => ({ default: m.LedgerView })));
const ReceiptsView = lazy(() => import('./components/ReceiptsView').then(m => ({ default: m.ReceiptsView })));
const ReportsView = lazy(() => import('./components/ReportsView').then(m => ({ default: m.ReportsView })));
const AddTransactionModal = lazy(() => import('./components/AddTransactionModal').then(m => ({ default: m.AddTransactionModal })));
const AddMemberModal = lazy(() => import('./components/AddMemberModal').then(m => ({ default: m.AddMemberModal })));
const SettingsModal = lazy(() => import('./components/SettingsModal').then(m => ({ default: m.SettingsModal })));
const AuthModal = lazy(() => import('./components/AuthModal').then(m => ({ default: m.AuthModal })));

const ViewFallback: React.FC = () => (
  <div className="flex items-center justify-center py-24 text-slate-400 text-sm">
    Loading…
  </div>
);

const MainContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <Suspense fallback={<ViewFallback />}>
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'members' && <MembersView />}
          {activeTab === 'ledger' && <LedgerView />}
          {activeTab === 'receipts' && <ReceiptsView />}
          {activeTab === 'reports' && <ReportsView />}
        </Suspense>
      </div>
    </div>
  );
};

export default function App() {
  const { currentUser, isAddTxModalOpen, isAddMemberModalOpen, isSettingsModalOpen } = useApp();

  return (
    <AppProvider>
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
        {!currentUser && (
          <Suspense fallback={null}>
            <AuthModal />
          </Suspense>
        )}

        {currentUser && (
          <>
            <Navbar />

            <div className="flex-1 flex flex-col md:flex-row">
              <Sidebar />
              <MainContent />
            </div>

            {/* Global Modals — mounted only while open to avoid rendering hidden trees */}
            <Suspense fallback={null}>
              {isAddTxModalOpen && <AddTransactionModal />}
              {isAddMemberModalOpen && <AddMemberModal />}
              {isSettingsModalOpen && <SettingsModal />}
            </Suspense>
          </>
        )}
      </div>
    </AppProvider>
  );
}
