import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import { 
  Activity, Shield, AlertTriangle, Search, RefreshCw, 
  Zap, Eye, Scan, AlertOctagon, Target, ArrowRight,
  CheckCircle, XCircle, Loader2, Cpu, Waves, CircleDot
} from 'lucide-react';
import { dashboardApi, watchlistApi, fraudApi, formatEther, formatAddress, formatNumber } from '../services/api';

const CryptoRadarDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentTxs, setRecentTxs] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchAddress, setSearchAddress] = useState('');
  const [fraudResult, setFraudResult] = useState(null);
  const [checking, setChecking] = useState(false);

  // Sadece sayfa ilk açıldığında veri çek - interval YOK
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsData, txsData, watchlistData] = await Promise.all([
        dashboardApi.getStats().catch(() => null),
        dashboardApi.getRecentTransactions(10).catch(() => []),
        watchlistApi.getAll().catch(() => [])
      ]);
      if (statsData) setStats(statsData);
      setRecentTxs(txsData);
      setWatchlist(watchlistData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFraudCheck = async () => {
    if (!searchAddress.trim()) return;
    setChecking(true);
    setFraudResult(null);
    try {
      const result = await fraudApi.check(searchAddress.trim());
      setFraudResult(result);
    } catch (error) {
      setFraudResult({ error: true, message: 'Analysis failed - Address may not be in watchlist' });
    } finally {
      setChecking(false);
    }
  };

  const handleAddAndCheck = async () => {
    if (!searchAddress.trim()) return;
    setChecking(true);
    setFraudResult({ loading: true, message: 'Fetching blockchain data... This may take 1-2 minutes.' });
    try {
      await watchlistApi.add(searchAddress.trim());
      setFraudResult({ loading: true, message: 'Running fraud analysis...' });
      const result = await fraudApi.check(searchAddress.trim());
      setFraudResult(result);
      await loadDashboardData();
    } catch (error) {
      setFraudResult({ error: true, message: error.message || 'Failed to analyze address' });
    } finally {
      setChecking(false);
    }
  };

  const threatData = [
    { subject: 'Wash Trading', A: 85, fullMark: 100 },
    { subject: 'Gas Manip.', A: 62, fullMark: 100 },
    { subject: 'Value Anomaly', A: 78, fullMark: 100 },
    { subject: 'Pattern', A: 45, fullMark: 100 },
    { subject: 'Spam', A: 33, fullMark: 100 },
  ];

  const activityData = [
    { time: '00:00', normal: 120, suspicious: 8 },
    { time: '04:00', normal: 80, suspicious: 3 },
    { time: '08:00', normal: 200, suspicious: 15 },
    { time: '12:00', normal: 350, suspicious: 28 },
    { time: '16:00', normal: 280, suspicious: 22 },
    { time: '20:00', normal: 180, suspicious: 12 },
    { time: 'Now', normal: 220, suspicious: 18 },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="relative z-10">
        {/* Top Bar - Sadece durum göstergesi */}
        <div className="border-b border-slate-800 bg-slate-900/50 px-6 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">Dashboard</h1>
            <p className="text-xs text-slate-500">Transaction monitoring and pattern detection</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
              <span className="text-xs text-emerald-400">Online</span>
            </div>
            <button 
              onClick={loadDashboardData}
              disabled={loading}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 text-slate-400 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <main className="p-6">
          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <StatCard icon={<Activity className="w-4 h-4" />} label="Transactions" value={formatNumber(stats?.totalTransactions || 0)} color="cyan" />
            <StatCard icon={<Eye className="w-4 h-4" />} label="Watched" value={formatNumber(stats?.watchedAddresses || 0)} color="purple" />
            <StatCard icon={<Shield className="w-4 h-4" />} label="Blocks" value={formatNumber(stats?.totalBlocks || 0)} color="amber" />
            <StatCard icon={<Cpu className="w-4 h-4" />} label="AI Accuracy" value="98.4%" color="emerald" />
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-12 gap-6">
            {/* Left - Charts */}
            <div className="col-span-4 space-y-6">
              {/* Threat Radar */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
                <h2 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
                  <Target className="w-4 h-4 text-purple-400" />
                  Threat Analysis
                </h2>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={threatData}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <Radar dataKey="A" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Activity Chart */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
                <h2 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  Network Activity
                </h2>
                <div className="h-36">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activityData}>
                      <defs>
                        <linearGradient id="normalGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} />
                      <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '11px' }} />
                      <Area type="monotone" dataKey="normal" stroke="#10b981" strokeWidth={1.5} fill="url(#normalGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Center - Scanner */}
            <div className="col-span-5 space-y-6">
              {/* Address Scanner */}
              <div className="bg-slate-900/50 border border-cyan-500/30 rounded-xl p-5">
                <h2 className="text-sm font-medium text-white flex items-center gap-2 mb-4">
                  <Scan className="w-4 h-4 text-cyan-400" />
                  Address Scanner
                </h2>
                
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={searchAddress}
                    onChange={(e) => setSearchAddress(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddAndCheck()}
                    placeholder="Enter Ethereum address..."
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>

                <button
                  onClick={handleAddAndCheck}
                  disabled={checking || !searchAddress.trim()}
                  className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white text-sm font-medium rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                  {checking ? 'Analyzing...' : 'Scan for Fraud'}
                </button>

                {fraudResult && (
                  <div className={`mt-4 p-4 rounded-lg border ${
                    fraudResult.loading ? 'bg-cyan-500/10 border-cyan-500/30' :
                    fraudResult.error ? 'bg-slate-800/50 border-slate-700' :
                    fraudResult.fraud ? 'bg-red-500/10 border-red-500/30' : 'bg-emerald-500/10 border-emerald-500/30'
                  }`}>
                    <div className="flex items-start gap-3">
                      {fraudResult.loading ? <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" /> :
                       fraudResult.error ? <AlertOctagon className="w-5 h-5 text-slate-400" /> :
                       fraudResult.fraud ? <XCircle className="w-5 h-5 text-red-400" /> : <CheckCircle className="w-5 h-5 text-emerald-400" />}
                      <div className="flex-1">
                        <p className={`font-medium text-sm ${
                          fraudResult.loading ? 'text-cyan-400' :
                          fraudResult.error ? 'text-slate-400' : 
                          fraudResult.fraud ? 'text-red-400' : 'text-emerald-400'
                        }`}>
                          {fraudResult.loading ? 'Processing...' :
                           fraudResult.error ? 'Analysis Failed' : 
                           fraudResult.fraud ? 'Fraud Detected' : 'Address Safe'}
                        </p>
                        <p className="text-slate-500 text-xs mt-1">{fraudResult.message}</p>
                        {fraudResult.fraudProbability !== undefined && (
                          <div className="mt-2 flex gap-4 text-xs">
                            <span className="text-red-400">Fraud: {(fraudResult.fraudProbability * 100).toFixed(1)}%</span>
                            <span className="text-emerald-400">Normal: {(fraudResult.normalProbability * 100).toFixed(1)}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Live Feed */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-medium text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    Recent Transactions
                  </h2>
                  <span className="text-xs text-slate-500">{recentTxs.length} txs</span>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {recentTxs.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <Waves className="w-6 h-6 mx-auto mb-2 opacity-50" />
                      <p className="text-xs">No transactions</p>
                    </div>
                  ) : (
                    recentTxs.map((tx, i) => (
                      <div key={i} className="bg-slate-800/30 rounded-lg p-3 hover:bg-slate-800/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <ArrowRight className="w-3 h-3 text-cyan-400" />
                            <span className="font-mono text-xs text-slate-400">{formatAddress(tx.hash, 8)}</span>
                          </div>
                          <span className="text-sm font-medium text-white">{formatEther(tx.value)} ETH</span>
                        </div>
                        <p className="text-[10px] text-slate-600 mt-1 font-mono">
                          {formatAddress(tx.fromAddress)} → {formatAddress(tx.toAddress)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right - Watchlist */}
            <div className="col-span-3 space-y-6">
              {/* Watchlist */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-medium text-white flex items-center gap-2">
                    <Eye className="w-4 h-4 text-purple-400" />
                    Watchlist
                  </h2>
                  <span className="text-xs text-slate-500">{watchlist.length}</span>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {watchlist.length === 0 ? (
                    <div className="text-center py-6 text-slate-500">
                      <CircleDot className="w-6 h-6 mx-auto mb-2 opacity-50" />
                      <p className="text-xs">No addresses</p>
                    </div>
                  ) : (
                    watchlist.map((addr, i) => (
                      <div key={i} className="bg-slate-800/30 rounded-lg p-3">
                        <p className="font-mono text-xs text-purple-400 mb-1">{formatAddress(addr.address, 10)}</p>
                        <div className="flex justify-between text-[10px] text-slate-500">
                          <span>{addr.totalTransactions} txs</span>
                          <span>{formatEther(addr.totalEtherBalance)} ETH</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* AI Status */}
              <div className="bg-gradient-to-br from-cyan-500/5 to-purple-500/5 border border-cyan-500/20 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center">
                    <Cpu className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">AI Engine</p>
                    <p className="text-[10px] text-cyan-400">Active</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Accuracy</span>
                      <span className="text-white">98.4%</span>
                    </div>
                    <div className="h-1 bg-slate-800 rounded-full">
                      <div className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full" style={{ width: '98%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">False Positive</span>
                      <span className="text-white">0.12%</span>
                    </div>
                    <div className="h-1 bg-slate-800 rounded-full">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '1%' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => {
  const colors = {
    cyan: 'border-cyan-500/30 text-cyan-400',
    purple: 'border-purple-500/30 text-purple-400',
    amber: 'border-amber-500/30 text-amber-400',
    emerald: 'border-emerald-500/30 text-emerald-400',
  };

  return (
    <div className={`bg-slate-900/50 border ${colors[color].split(' ')[0]} rounded-xl p-4`}>
      <div className={`${colors[color].split(' ')[1]} mb-2`}>{icon}</div>
      <p className="text-xl font-bold text-white">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
};

export default CryptoRadarDashboard;
