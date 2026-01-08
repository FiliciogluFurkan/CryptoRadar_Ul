import { useState } from 'react';
import './index.css';

import { LayoutDashboard, Wallet, Search, Shield, ChevronLeft, ChevronRight } from 'lucide-react';

import CryptoRadarDashboard from './dashboards/CryptoRadarDashboard';
import TransactionsDashboard from './dashboards/TransactionsDashboard';
import WalletProfileDashboard from './dashboards/WalletProfileDashboard';

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'from-cyan-400 to-purple-400' },
    { id: 'transactions', label: 'Transactions', icon: Search, color: 'from-amber-400 to-orange-400' },
    { id: 'wallets', label: 'Wallet Profiles', icon: Wallet, color: 'from-purple-400 to-pink-400' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 border-r border-slate-800 min-h-screen flex flex-col transition-all duration-300 relative shrink-0 sticky top-0`}>
        {/* Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-8 w-6 h-6 bg-slate-800 border border-slate-700 rounded-full flex items-center justify-center hover:bg-slate-700 transition-all z-50"
        >
          {sidebarOpen ? <ChevronLeft className="w-3 h-3 text-slate-400" /> : <ChevronRight className="w-3 h-3 text-slate-400" />}
        </button>

        {/* Logo */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-white">CryptoRadar</h1>
                <p className="text-xs text-slate-500">Fraud Detection</p>
              </div>
            )}
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            {menuItems.map(({ id, label, icon: Icon, color }) => (
              <button
                key={id}
                onClick={() => setActivePage(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activePage === id
                    ? `bg-gradient-to-r ${color} text-white shadow-lg`
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 min-w-[20px]" />
                {sidebarOpen && <span className="font-medium">{label}</span>}
              </button>
            ))}
          </div>
        </nav>

        {/* Footer */}
        {sidebarOpen && (
          <div className="p-4 border-t border-slate-800">
            <div className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 rounded-xl p-4">
              <p className="text-xs text-slate-400 mb-2">AI-Powered Analysis</p>
              <p className="text-sm text-white">Real-time fraud detection using machine learning</p>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-screen overflow-auto">
        {activePage === 'dashboard' && <CryptoRadarDashboard />}
        {activePage === 'transactions' && <TransactionsDashboard />}
        {activePage === 'wallets' && <WalletProfileDashboard />}
      </div>
    </div>
  );
}

export default App;
