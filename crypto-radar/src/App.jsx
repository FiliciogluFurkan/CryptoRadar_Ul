import { useState } from 'react';
import './index.css';

// ICONS
import { LayoutDashboard, Cpu, Home, Search } from 'lucide-react';

// DASHBOARDS
import CryptoRadarDashboard from './dashboards/CryptoRadarDashboard';
import CryptoRadarDashboard2 from './dashboards/CryptoRadarDashboard2';
import AddressExplorerDashboard from './dashboards/TransactionsDashboard';
import WalletProfileDashboard from './dashboards/WalletProfileDashboard';

function App() {
  const [activePage, setActivePage] = useState('crypto-ai');

  const menuItems = [
    { id: 'crypto-ai', label: 'AI Dashboard', icon: Cpu },
    { id: 'default', label: 'Default Dashboard', icon: LayoutDashboard },
    { id: 'address', label: 'Address Explorer', icon: Search },
    { id: 'wallet', label: 'wallet', icon: Search }

  ];

  return (
    <div className="flex min-h-screen bg-slate-900 text-white">

      {/* ===== Animated Sidebar ===== */}
      <div className="
        group
        bg-slate-950 border-r border-slate-800 
        h-screen
        flex flex-col items-center
        transition-all duration-300
        w-16 hover:w-48
        overflow-hidden
      ">

        <div className="py-6 text-cyan-400 font-bold text-lg whitespace-nowrap">
          <div className="opacity-0 group-hover:opacity-100 transition text-center">
            MENU
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-4 w-full">

          {menuItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActivePage(id)}
              className={`
                flex items-center gap-3 px-4 py-3 mx-2 rounded-md transition-all
                ${activePage === id ? 'bg-cyan-500 text-slate-900 shadow-lg' : 'hover:bg-slate-800'}
              `}
            >
              <Icon className="w-5 h-5 min-w-[20px]" />

              <span className="opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap">
                {label}
              </span>
            </button>
          ))}

        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 min-h-screen overflow-auto">
        {activePage === 'crypto-ai' && <CryptoRadarDashboard />}
        {activePage === 'default' && <CryptoRadarDashboard2 />}
        {activePage === 'address' && <AddressExplorerDashboard />}
        {activePage === 'wallet' && <WalletProfileDashboard />}

      </div>

    </div>
  );
}

export default App;
