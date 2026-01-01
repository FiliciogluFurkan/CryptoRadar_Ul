import React, { useState } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Wallet, AlertTriangle, TrendingUp, TrendingDown, Activity, Clock, DollarSign, Zap, Shield, Target, Copy, ExternalLink, Users } from 'lucide-react';

const WalletProfileDashboard = () => {
  const [selectedWallet, setSelectedWallet] = useState('0x742d35Cc6634C0532925a3b844Bc9e7595f0a8d');
  const [searchInput, setSearchInput] = useState('');
  const [timeRange, setTimeRange] = useState('30d');
  const [copied, setCopied] = useState(false);

  // Mock wallet database
  const walletDatabase = {
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0a8d': {
      address: '0x742d35Cc6634C0532925a3b844Bc9e7595f0a8d',
      balance: '1,247.83',
      balanceUSD: '2,341,567.89',
      firstSeen: '2023-01-15',
      lastActivity: '2 hours ago',
      totalTransactions: 3847,
      riskScore: 78,
      riskLevel: 'High',
      tags: ['High Frequency Trader', 'Possible Bot', 'Gas Manipulator'],
      isContract: false
    },
    '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984': {
      address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
      balance: '523.45',
      balanceUSD: '985,234.12',
      firstSeen: '2022-08-22',
      lastActivity: '15 mins ago',
      totalTransactions: 1256,
      riskScore: 92,
      riskLevel: 'Critical',
      tags: ['Wash Trading', 'Circular Pattern', 'MEV Bot'],
      isContract: false
    },
    '0x8e7d40a85d5aF5bf1D1762F925BDADdC4201F123': {
      address: '0x8e7d40a85d5aF5bf1D1762F925BDADdC4201F123',
      balance: '89.12',
      balanceUSD: '167,890.45',
      firstSeen: '2024-02-10',
      lastActivity: '1 day ago',
      totalTransactions: 456,
      riskScore: 23,
      riskLevel: 'Low',
      tags: ['Normal User', 'DeFi Trader'],
      isContract: false
    },
    '0x6a1f30a85d5aF5bf1D1762F925BDADdC4201F456': {
      address: '0x6a1f30a85d5aF5bf1D1762F925BDADdC4201F456',
      balance: '2,456.78',
      balanceUSD: '4,623,456.89',
      firstSeen: '2021-05-12',
      lastActivity: '3 hours ago',
      totalTransactions: 8923,
      riskScore: 55,
      riskLevel: 'Medium',
      tags: ['Whale', 'Long Term Holder'],
      isContract: false
    }
  };

  const walletInfo = walletDatabase[selectedWallet] || walletDatabase['0x742d35Cc6634C0532925a3b844Bc9e7595f0a8d'];

  const handleSearch = () => {
    const trimmedInput = searchInput.trim();
    if (trimmedInput && walletDatabase[trimmedInput]) {
      setSelectedWallet(trimmedInput);
    } else if (trimmedInput) {
      alert('Wallet not found in database. Try one of these:\n\n' + Object.keys(walletDatabase).join('\n'));
    }
  };

  const transactionHistory = [
    { date: '2024-11', sent: 124, received: 98, value: 2847 },
    { date: '2024-10', sent: 156, received: 112, value: 3124 },
    { date: '2024-09', sent: 189, received: 145, value: 4567 },
    { date: '2024-08', sent: 145, received: 123, value: 3289 },
    { date: '2024-07', sent: 167, received: 134, value: 3890 },
    { date: '2024-06', sent: 198, received: 156, value: 4234 },
  ];

  const balanceHistory = [
    { date: 'Week 1', balance: 1150 },
    { date: 'Week 2', balance: 1180 },
    { date: 'Week 3', balance: 1220 },
    { date: 'Week 4', balance: 1248 },
  ];

  const tokenDistribution = [
    { name: 'ETH', value: 65, color: '#64748b' },
    { name: 'USDT', value: 20, color: '#475569' },
    { name: 'USDC', value: 10, color: '#334155' },
    { name: 'Other', value: 5, color: '#1e293b' },
  ];

  const riskFactors = [
    { factor: 'High Frequency Trading', score: 85, impact: 'Critical' },
    { factor: 'Gas Price Manipulation', score: 72, impact: 'High' },
    { factor: 'Unusual Transaction Patterns', score: 68, impact: 'High' },
    { factor: 'Large Value Transfers', score: 45, impact: 'Medium' },
    { factor: 'Contract Interactions', score: 32, impact: 'Low' },
  ];

  const recentTransactions = [
    {
      id: 1,
      type: 'sent',
      hash: '0xa7f3b2c8d9e1f4a5b6c7d8e9f0a1b2c3',
      counterparty: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
      value: '47.3 ETH',
      timestamp: Date.now() - 7200000,
      status: 'confirmed',
      risk: 85
    },
    {
      id: 2,
      type: 'received',
      hash: '0x3bd7e1a2b3c4d5e6f7a8b9c0d1e2f3a4',
      counterparty: '0x8e7d40a85d5aF5bf1D1762F925BDADdC4201F123',
      value: '12.8 ETH',
      timestamp: Date.now() - 14400000,
      status: 'confirmed',
      risk: 22
    },
    {
      id: 3,
      type: 'sent',
      hash: '0x5f2c9a4b3e1d6f8a7c5b4d9e8f1a2b3c',
      counterparty: '0x6a1f30a85d5aF5bf1D1762F925BDADdC4201F456',
      value: '156.7 ETH',
      timestamp: Date.now() - 21600000,
      status: 'confirmed',
      risk: 91
    },
    {
      id: 4,
      type: 'received',
      hash: '0x8c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f',
      counterparty: '0x3f8e60a85d5aF5bf1D1762F925BDADdC4201F789',
      value: '8.2 ETH',
      timestamp: Date.now() - 28800000,
      status: 'confirmed',
      risk: 15
    },
  ];

  const relatedWallets = [
    { address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', transactions: 45, relationship: 'Frequent Counterparty', risk: 82 },
    { address: '0x8e7d40a85d5aF5bf1D1762F925BDADdC4201F123', transactions: 32, relationship: 'Possible Same Owner', risk: 78 },
    { address: '0x6a1f30a85d5aF5bf1D1762F925BDADdC4201F456', transactions: 28, relationship: 'Circular Trading Partner', risk: 89 },
  ].filter(w => w.address !== selectedWallet);

  const getRiskColor = (risk) => {
    if (risk >= 80) return { bg: 'bg-red-900/30', border: 'border-red-800/50', text: 'text-red-400', bar: 'bg-red-600' };
    if (risk >= 60) return { bg: 'bg-orange-900/30', border: 'border-orange-800/50', text: 'text-orange-400', bar: 'bg-orange-600' };
    if (risk >= 40) return { bg: 'bg-yellow-900/30', border: 'border-yellow-800/50', text: 'text-yellow-400', bar: 'bg-yellow-600' };
    return { bg: 'bg-green-900/30', border: 'border-green-800/50', text: 'text-green-400', bar: 'bg-green-600' };
  };

  const getTimeAgo = (timestamp) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(walletInfo.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const walletColors = getRiskColor(walletInfo.riskScore);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-medium text-slate-100 mb-1">Wallet Profile</h1>
              <p className="text-sm text-slate-500">Detailed wallet analysis and behavioral patterns</p>
            </div>
            
            {/* Search Box */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search wallet address..."
                className="w-96 bg-slate-900 border border-slate-800 rounded px-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-700"
              />
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded text-sm transition-colors"
              >
                Search
              </button>
            </div>
          </div>
          
          {/* Quick Access Buttons */}
          <div className="flex items-center gap-2 mt-4">
            <span className="text-xs text-slate-500">Quick access:</span>
            {Object.keys(walletDatabase).map((addr) => (
              <button
                key={addr}
                onClick={() => setSelectedWallet(addr)}
                className={`px-3 py-1 rounded text-xs transition-colors ${
                  selectedWallet === addr
                    ? 'bg-slate-700 text-slate-200 border border-slate-600'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                }`}
              >
                {addr.substring(0, 6)}...{addr.substring(addr.length - 4)}
              </button>
            ))}
          </div>
        </div>

        {/* Wallet Header Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-3">
              <div className={`w-12 h-12 rounded ${walletColors.bg} border ${walletColors.border} flex items-center justify-center`}>
                <Wallet className={`w-6 h-6 ${walletColors.text}`} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-base text-slate-300">{walletInfo.address.substring(0, 10)}...{walletInfo.address.substring(walletInfo.address.length - 8)}</span>
                  <button onClick={copyAddress} className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded transition-colors">
                    <Copy className="w-3 h-3 text-slate-400" />
                  </button>
                  {copied && <span className="text-xs text-green-400">Copied</span>}
                  <button className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded transition-colors">
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  {walletInfo.tags.map((tag, index) => (
                    <span key={index} className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-slate-400">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className={`px-5 py-3 ${walletColors.bg} border ${walletColors.border} rounded-lg`}>
              <div className={`text-xs ${walletColors.text} mb-1`}>Risk Score</div>
              <div className={`text-3xl font-medium ${walletColors.text}`}>{walletInfo.riskScore}</div>
              <div className={`text-xs ${walletColors.text} mt-1`}>{walletInfo.riskLevel}</div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-5 gap-3">
            <div className="bg-slate-950 rounded-lg p-3 border border-slate-800">
              <div className="text-xs text-slate-500 mb-2">Balance</div>
              <div className="text-xl font-medium text-slate-200">{walletInfo.balance}</div>
              <div className="text-xs text-slate-600 mt-1">${walletInfo.balanceUSD}</div>
            </div>

            <div className="bg-slate-950 rounded-lg p-3 border border-slate-800">
              <div className="text-xs text-slate-500 mb-2">Transactions</div>
              <div className="text-xl font-medium text-slate-200">{walletInfo.totalTransactions.toLocaleString()}</div>
              <div className="text-xs text-slate-600 mt-1">Total</div>
            </div>

            <div className="bg-slate-950 rounded-lg p-3 border border-slate-800">
              <div className="text-xs text-slate-500 mb-2">First Seen</div>
              <div className="text-base font-medium text-slate-200">{walletInfo.firstSeen}</div>
              <div className="text-xs text-slate-600 mt-1">Account age</div>
            </div>

            <div className="bg-slate-950 rounded-lg p-3 border border-slate-800">
              <div className="text-xs text-slate-500 mb-2">Last Activity</div>
              <div className="text-base font-medium text-slate-200">{walletInfo.lastActivity}</div>
              <div className="text-xs text-slate-600 mt-1">Recent</div>
            </div>

            <div className="bg-slate-950 rounded-lg p-3 border border-slate-800">
              <div className="text-xs text-slate-500 mb-2">Type</div>
              <div className="text-base font-medium text-slate-200">{walletInfo.isContract ? 'Contract' : 'EOA'}</div>
              <div className="text-xs text-slate-600 mt-1">Account</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {/* Balance History */}
          <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-medium text-slate-200">Balance History</h2>
              <select className="bg-slate-950 border border-slate-800 rounded px-3 py-1 text-sm text-slate-300">
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={balanceHistory}>
                <defs>
                  <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#64748b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" style={{ fontSize: '11px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '11px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '6px',
                    fontSize: '11px'
                  }}
                />
                <Area type="monotone" dataKey="balance" stroke="#64748b" strokeWidth={1.5} fill="url(#balanceGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Token Distribution */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
            <h2 className="text-base font-medium text-slate-200 mb-4">Portfolio</h2>
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie
                  data={tokenDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={65}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {tokenDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '6px',
                    fontSize: '11px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 mt-3">
              {tokenDistribution.map((token, i) => (
                <div key={i} className="flex items-center gap-2 bg-slate-950 rounded p-2">
                  <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: token.color }}></div>
                  <div className="text-xs">
                    <div className="text-slate-400">{token.name}</div>
                    <div className="font-medium text-slate-300">{token.value}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {/* Transaction Activity */}
          <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-5">
            <h2 className="text-base font-medium text-slate-200 mb-4">Transaction Activity</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={transactionHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" style={{ fontSize: '11px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '11px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: '6px',
                    fontSize: '11px'
                  }}
                />
                <Bar dataKey="sent" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="received" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center justify-center gap-4 mt-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-sm"></div>
                <span className="text-xs text-slate-400">Sent</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-sm"></div>
                <span className="text-xs text-slate-400">Received</span>
              </div>
            </div>
          </div>

          {/* Risk Factors */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
            <h2 className="text-base font-medium text-slate-200 mb-4">Risk Factors</h2>
            <div className="space-y-3">
              {riskFactors.map((factor, index) => {
                const colors = getRiskColor(factor.score);
                return (
                  <div key={index} className="bg-slate-950 rounded p-3 border border-slate-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-slate-300">{factor.factor}</span>
                      <span className={`text-xs font-medium ${colors.text}`}>{factor.score}</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${colors.bar} rounded-full`}
                        style={{ width: `${factor.score}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{factor.impact}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Recent Transactions */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
            <h2 className="text-base font-medium text-slate-200 mb-4">Recent Transactions</h2>
            <div className="space-y-2">
              {recentTransactions.map((tx) => {
                const colors = getRiskColor(tx.risk);
                return (
                  <div key={tx.id} className="bg-slate-950 rounded p-3 border border-slate-800 hover:border-slate-700 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {tx.type === 'sent' ? (
                          <TrendingDown className="w-4 h-4 text-red-400" />
                        ) : (
                          <TrendingUp className="w-4 h-4 text-green-400" />
                        )}
                        <div>
                          <div className="text-xs text-slate-500 capitalize">{tx.type}</div>
                          <div className="font-mono text-xs text-slate-400">{tx.hash.substring(0, 16)}...</div>
                        </div>
                      </div>
                      <div className={`px-2 py-0.5 ${colors.bg} border ${colors.border} rounded text-xs ${colors.text}`}>
                        {tx.risk}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-base font-medium text-slate-200">{tx.value}</div>
                      <div className="text-xs text-slate-500">{getTimeAgo(tx.timestamp)}</div>
                    </div>
                    <div className="text-xs text-slate-600 mt-1 font-mono">
                      {tx.type === 'sent' ? 'To: ' : 'From: '}{tx.counterparty.substring(0, 12)}...
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Related Wallets */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
            <h2 className="text-base font-medium text-slate-200 mb-4">Related Wallets</h2>
            <div className="space-y-2">
              {relatedWallets.map((wallet, index) => {
                const colors = getRiskColor(wallet.risk);
                return (
                  <button
                    key={index}
                    onClick={() => setSelectedWallet(wallet.address)}
                    className="w-full text-left bg-slate-950 rounded p-3 border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-mono text-xs text-slate-400 mb-1">
                          {wallet.address.substring(0, 12)}...{wallet.address.substring(wallet.address.length - 8)}
                        </div>
                        <div className="text-xs text-slate-500">{wallet.relationship}</div>
                      </div>
                      <div className={`px-2 py-0.5 ${colors.bg} border ${colors.border} rounded text-xs ${colors.text}`}>
                        {wallet.risk}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>{wallet.transactions} shared</span>
                      <span className="text-slate-500">Click to view →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletProfileDashboard;