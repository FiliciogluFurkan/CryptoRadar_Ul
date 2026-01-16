import { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { 
  Wallet, AlertTriangle, TrendingUp, TrendingDown, Clock, ExternalLink, Search, 
  Shield, RefreshCw, Trash2, Activity, Users, FileCode, Coins, Timer, ArrowUpRight, ArrowDownLeft,
  Gauge, Calendar, Zap
} from 'lucide-react';
import { watchlistApi, fraudApi, dashboardApi, formatEthBalance, formatNumber } from '../services/api';
import CopyableAddress from '../components/CopyableAddress';

const WalletProfileDashboard = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [walletTxs, setWalletTxs] = useState([]); // Recent transactions (20)
  const [allWalletTxs, setAllWalletTxs] = useState([]); // All transactions (for charts)
  const [fraudResult, setFraudResult] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => { loadWatchlist(); }, []);
  useEffect(() => { 
    if (selectedWallet) {
      loadWalletTransactions(selectedWallet.address);
    }
    // Adres değiştiğinde fraud sonucunu temizle
    setFraudResult(null);
  }, [selectedWallet]);

  const loadWatchlist = async () => {
    setLoading(true);
    try {
      const data = await watchlistApi.getAll();
      setWatchlist(data);
      if (data.length > 0 && !selectedWallet) setSelectedWallet(data[0]);
    } catch (error) { console.error('Failed to load watchlist:', error); }
    finally { setLoading(false); }
  };

  const loadWalletTransactions = async (address) => {
    try {
      // Recent transactions (son 20)
      const txs = await dashboardApi.getTransactionsByAddress(address);
      setWalletTxs(txs);
      
      // All transactions (chart'lar için)
      const allTxs = await dashboardApi.getAllTransactionsByAddress(address);
      setAllWalletTxs(allTxs);
    } catch (error) { 
      setWalletTxs([]); 
      setAllWalletTxs([]);
    }
  };

  const handleAddAddress = async () => {
    if (!searchInput.trim()) return;
    setAdding(true);
    try {
      const newAddr = await watchlistApi.add(searchInput.trim());
      await loadWatchlist();
      setSelectedWallet(newAddr);
      setSearchInput('');
    } catch (error) { console.error('Failed:', error); }
    finally { setAdding(false); }
  };

  const handleRemoveAddress = async (address) => {
    try {
      await watchlistApi.remove(address);
      await loadWatchlist();
      if (selectedWallet?.address === address) setSelectedWallet(null);
    } catch (error) { console.error('Failed:', error); }
  };

  const handleFraudCheck = async () => {
    if (!selectedWallet) return;
    setChecking(true);
    setFraudResult(null);
    try { setFraudResult(await fraudApi.check(selectedWallet.address)); }
    catch (error) { setFraudResult({ error: true, message: 'Fraud check failed' }); }
    finally { setChecking(false); }
  };

  // Helper functions
  const formatTime = (mins) => {
    if (!mins || mins === 0) return '0';
    if (mins < 60) return `${mins.toFixed(1)} min`;
    if (mins < 1440) return `${(mins / 60).toFixed(1)} hrs`;
    return `${(mins / 1440).toFixed(1)} days`;
  };

  const getActivityLevel = (wallet) => {
    if (!wallet) return { level: 'Unknown', color: 'slate' };
    const txPerDay = wallet.timeDiffFirstLastMins > 0 
      ? (wallet.totalTransactions / (wallet.timeDiffFirstLastMins / 1440)) 
      : 0;
    if (txPerDay > 10) return { level: 'Very High', color: 'red' };
    if (txPerDay > 5) return { level: 'High', color: 'amber' };
    if (txPerDay > 1) return { level: 'Medium', color: 'cyan' };
    return { level: 'Low', color: 'emerald' };
  };

  const getRiskColor = (score) => {
    if (score >= 75) return '#ef4444'; // red
    if (score >= 50) return '#f59e0b'; // amber
    if (score >= 25) return '#eab308'; // yellow
    return '#10b981'; // emerald
  };

  const getRiskBadgeStyle = (level) => {
    switch (level) {
      case 'HIGH': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      case 'MEDIUM': return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'LOW': return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
      case 'SAFE': return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
    }
  };

  // Time-based analysis data
  const getActivityTimeline = () => {
    if (!allWalletTxs || allWalletTxs.length === 0) return [];
    
    // Group transactions by date
    const txByDate = {};
    allWalletTxs.forEach(tx => {
      if (tx.blockTimestamp) {
        const date = new Date(tx.blockTimestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (!txByDate[date]) {
          txByDate[date] = { date, sent: 0, received: 0, total: 0, volume: 0 };
        }
        const isSent = tx.isOutgoing !== undefined ? tx.isOutgoing : tx.fromAddress?.toLowerCase() === selectedWallet?.address?.toLowerCase();
        if (isSent) {
          txByDate[date].sent++;
        } else {
          txByDate[date].received++;
        }
        txByDate[date].total++;
        txByDate[date].volume += Number(tx.value) || 0;
      }
    });
    
    return Object.values(txByDate).slice(-10); // Last 10 days with activity
  };

  const getHourlyDistribution = () => {
    if (!allWalletTxs || allWalletTxs.length === 0) return [];
    
    // Group by hour of day
    const hourCounts = Array(24).fill(0);
    allWalletTxs.forEach(tx => {
      if (tx.blockTimestamp) {
        const hour = new Date(tx.blockTimestamp).getHours();
        hourCounts[hour]++;
      }
    });
    
    return hourCounts.map((count, hour) => ({
      hour: `${hour.toString().padStart(2, '0')}:00`,
      count,
      label: hour === 0 ? '12 AM' : hour === 12 ? '12 PM' : hour < 12 ? `${hour} AM` : `${hour - 12} PM`
    }));
  };

  // Chart data
  const getTxDistribution = () => {
    if (!selectedWallet) return [];
    return [
      { name: 'Sent', value: selectedWallet.sentTnx || 0, color: '#ef4444' },
      { name: 'Received', value: selectedWallet.receivedTnx || 0, color: '#10b981' },
    ];
  };

  const getValueComparison = () => {
    if (!selectedWallet) return [];
    return [
      { name: 'Min Sent', value: Number(selectedWallet.minValSent) || 0 },
      { name: 'Avg Sent', value: Number(selectedWallet.avgValSent) || 0 },
      { name: 'Max Sent', value: Number(selectedWallet.maxValSent) || 0 },
      { name: 'Min Recv', value: Number(selectedWallet.minValueReceived) || 0 },
      { name: 'Avg Recv', value: Number(selectedWallet.avgValReceived) || 0 },
      { name: 'Max Recv', value: Number(selectedWallet.maxValueReceived) || 0 },
    ];
  };

  const activity = getActivityLevel(selectedWallet);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-white">Wallet Profiles</h1>
          <p className="text-slate-500 text-sm">Detailed wallet analysis and behavioral patterns</p>
        </div>

        {/* Add Address */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddAddress()}
                placeholder="Add new address to watchlist (0x...)"
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>
            <button onClick={handleAddAddress} disabled={adding || !searchInput.trim()}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white font-medium rounded-xl disabled:opacity-50 flex items-center gap-2">
              {adding ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
              Add Address
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Watchlist Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white mb-4">Watchlist ({watchlist.length})</h2>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
                  </div>
                ) : watchlist.length === 0 ? (
                  <p className="text-slate-500 text-center py-8 text-sm">No addresses in watchlist</p>
                ) : (
                  watchlist.map((wallet) => (
                    <div key={wallet.address} onClick={() => setSelectedWallet(wallet)}
                      className={`p-3 rounded-xl cursor-pointer transition-all group ${
                        selectedWallet?.address === wallet.address
                          ? 'bg-purple-500/20 border border-purple-500/40'
                          : 'bg-slate-800/50 border border-transparent hover:border-slate-700'
                      }`}>
                      <div className="flex items-center justify-between">
                        <CopyableAddress address={wallet.address} chars={8} className="text-sm text-slate-300" />
                        <button onClick={(e) => { e.stopPropagation(); handleRemoveAddress(wallet.address); }}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 rounded">
                          <Trash2 className="w-3 h-3 text-red-400" />
                        </button>
                      </div>
                      <div className="flex justify-between text-xs text-slate-500 mt-1">
                        <span>{wallet.totalTransactions} txs</span>
                        <span>{formatEthBalance(wallet.totalEtherBalance)} ETH</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {selectedWallet ? (
              <>
                {/* Wallet Header */}
                <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <Wallet className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <CopyableAddress address={selectedWallet.address} chars={10} className="text-lg text-white" />
                          <a href={`https://etherscan.io/address/${selectedWallet.address}`} target="_blank" rel="noopener noreferrer" 
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg">
                            <ExternalLink className="w-4 h-4 text-slate-400" />
                          </a>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {selectedWallet.firstTxTimestamp ? new Date(selectedWallet.firstTxTimestamp).toLocaleDateString() : 'N/A'}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-xs bg-${activity.color}-500/20 text-${activity.color}-400`}>
                            {activity.level} Activity
                          </span>
                        </div>
                      </div>
                    </div>
                    <button onClick={handleFraudCheck} disabled={checking}
                      className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-medium rounded-xl disabled:opacity-50 flex items-center gap-2">
                      {checking ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                      Check Fraud
                    </button>
                  </div>

                  {/* Fraud Result with Risk Score */}
                  {fraudResult && (
                    <div className={`mb-6 p-5 rounded-xl border ${fraudResult.fraud ? 'bg-red-500/10 border-red-500/30' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
                      <div className="flex flex-col md:flex-row gap-6">
                        {/* Risk Score Gauge */}
                        <div className="flex flex-col items-center justify-center min-w-[140px]">
                          <div className="relative w-28 h-28">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                              <circle cx="50" cy="50" r="40" fill="none" stroke="#334155" strokeWidth="8" />
                              <circle 
                                cx="50" cy="50" r="40" fill="none" 
                                stroke={getRiskColor(fraudResult.riskScore || 0)} 
                                strokeWidth="8" 
                                strokeLinecap="round"
                                strokeDasharray={`${(fraudResult.riskScore || 0) * 2.51} 251`}
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <span className="text-2xl font-bold text-white">{fraudResult.riskScore || 0}</span>
                              <span className="text-xs text-slate-400">/ 100</span>
                            </div>
                          </div>
                          <span className={`mt-2 px-3 py-1 rounded-full text-xs font-semibold ${getRiskBadgeStyle(fraudResult.riskLevel)}`}>
                            {fraudResult.riskLevel || 'UNKNOWN'}
                          </span>
                        </div>

                        {/* Fraud Details */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            {fraudResult.fraud ? <AlertTriangle className="w-6 h-6 text-red-400" /> : <Shield className="w-6 h-6 text-emerald-400" />}
                            <div>
                              <p className={`font-semibold ${fraudResult.fraud ? 'text-red-400' : 'text-emerald-400'}`}>
                                {fraudResult.fraud ? '⚠️ Potential Fraud Detected' : '✓ Address Appears Safe'}
                              </p>
                              <p className="text-slate-400 text-sm">{fraudResult.message}</p>
                            </div>
                          </div>
                          
                          {/* Probability Bars */}
                          {fraudResult.fraudProbability !== undefined && (
                            <div className="space-y-2 mb-4">
                              <div>
                                <div className="flex justify-between text-xs mb-1">
                                  <span className="text-slate-400">Fraud Probability</span>
                                  <span className="text-red-400">{(fraudResult.fraudProbability * 100).toFixed(1)}%</span>
                                </div>
                                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                  <div className="h-full bg-red-500 rounded-full transition-all" style={{ width: `${fraudResult.fraudProbability * 100}%` }} />
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between text-xs mb-1">
                                  <span className="text-slate-400">Normal Probability</span>
                                  <span className="text-emerald-400">{(fraudResult.normalProbability * 100).toFixed(1)}%</span>
                                </div>
                                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                  <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${fraudResult.normalProbability * 100}%` }} />
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Risk Factors */}
                          {fraudResult.riskFactors && fraudResult.riskFactors.length > 0 && (
                            <div>
                              <p className="text-xs text-slate-500 mb-2">Risk Factors:</p>
                              <div className="flex flex-wrap gap-2">
                                {fraudResult.riskFactors.map((factor, idx) => (
                                  <span key={idx} className="px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300">
                                    {factor}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Main Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatBox label="Total Transactions" value={formatNumber(selectedWallet.totalTransactions)} icon={<Activity className="w-4 h-4" />} color="purple" />
                    <StatBox label="Sent" value={formatNumber(selectedWallet.sentTnx)} icon={<ArrowUpRight className="w-4 h-4" />} color="red" />
                    <StatBox label="Received" value={formatNumber(selectedWallet.receivedTnx)} icon={<ArrowDownLeft className="w-4 h-4" />} color="emerald" />
                    <StatBox label="Balance" value={`${formatEthBalance(selectedWallet.totalEtherBalance)} ETH`} icon={<Wallet className="w-4 h-4" />} color="cyan" />
                  </div>
                </div>

                {/* ETH Flow & Transaction Distribution */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* ETH Flow */}
                  <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <Coins className="w-4 h-4 text-amber-400" /> ETH Flow
                    </h3>
                    <div className="space-y-4">
                      <div className="bg-slate-800/50 rounded-xl p-4">
                        <div className="flex justify-between mb-2">
                          <span className="text-slate-400 text-sm">Total Sent</span>
                          <span className="text-red-400 font-bold">{formatEthBalance(selectedWallet.totalEtherSent)} ETH</span>
                        </div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500 rounded-full" style={{ 
                            width: `${Math.min(100, (Number(selectedWallet.totalEtherSent) / (Number(selectedWallet.totalEtherSent) + Number(selectedWallet.totalEtherReceived) || 1)) * 100)}%` 
                          }} />
                        </div>
                      </div>
                      <div className="bg-slate-800/50 rounded-xl p-4">
                        <div className="flex justify-between mb-2">
                          <span className="text-slate-400 text-sm">Total Received</span>
                          <span className="text-emerald-400 font-bold">{formatEthBalance(selectedWallet.totalEtherReceived)} ETH</span>
                        </div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ 
                            width: `${Math.min(100, (Number(selectedWallet.totalEtherReceived) / (Number(selectedWallet.totalEtherSent) + Number(selectedWallet.totalEtherReceived) || 1)) * 100)}%` 
                          }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Transaction Distribution Pie */}
                  <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-purple-400" /> Transaction Distribution
                    </h3>
                    <div className="h-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={getTxDistribution()} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                            {getTxDistribution().map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Value Statistics & Network Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Value Statistics */}
                  <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-cyan-400" /> Value Statistics (ETH)
                    </h3>
                    <div className="h-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getValueComparison()} layout="vertical">
                          <XAxis type="number" stroke="#475569" fontSize={10} />
                          <YAxis type="category" dataKey="name" stroke="#475569" fontSize={10} width={60} />
                          <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} formatter={(v) => formatEthBalance(v)} />
                          <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Network & Timing Stats */}
                  <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <Users className="w-4 h-4 text-pink-400" /> Network & Timing
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      <MiniStat label="Unique Sent To" value={selectedWallet.uniqueSentToAddresses} icon={<ArrowUpRight className="w-3 h-3" />} />
                      <MiniStat label="Unique Recv From" value={selectedWallet.uniqueReceivedFromAddresses} icon={<ArrowDownLeft className="w-3 h-3" />} />
                      <MiniStat label="Avg Time Sent" value={formatTime(selectedWallet.avgMinBetweenSentTnx)} icon={<Timer className="w-3 h-3" />} />
                      <MiniStat label="Avg Time Recv" value={formatTime(selectedWallet.avgMinBetweenReceivedTnx)} icon={<Timer className="w-3 h-3" />} />
                      <MiniStat label="Account Age" value={formatTime(selectedWallet.timeDiffFirstLastMins)} icon={<Clock className="w-3 h-3" />} />
                      <MiniStat label="ERC20 Txs" value={formatNumber(selectedWallet.totalErc20Tnxs)} icon={<Coins className="w-3 h-3" />} />
                    </div>
                  </div>
                </div>

                {/* Time-Based Activity Analysis */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Activity Timeline */}
                  <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-cyan-400" /> Activity Timeline
                    </h3>
                    {getActivityTimeline().length > 0 ? (
                      <div className="h-44">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={getActivityTimeline()}>
                            <defs>
                              <linearGradient id="sentGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="receivedGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="date" stroke="#475569" fontSize={10} />
                            <YAxis stroke="#475569" fontSize={10} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                              labelStyle={{ color: '#94a3b8' }}
                            />
                            <Area type="monotone" dataKey="sent" stroke="#ef4444" fill="url(#sentGradient)" name="Sent" />
                            <Area type="monotone" dataKey="received" stroke="#10b981" fill="url(#receivedGradient)" name="Received" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-44 flex items-center justify-center text-slate-500 text-sm">
                        No transaction data available
                      </div>
                    )}
                  </div>

                  {/* Hourly Activity Heatmap */}
                  <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400" /> Hourly Activity Pattern
                    </h3>
                    {getHourlyDistribution().some(h => h.count > 0) ? (
                      <div className="h-44">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={getHourlyDistribution()}>
                            <XAxis 
                              dataKey="hour" 
                              stroke="#475569" 
                              fontSize={8} 
                              interval={2}
                              tickFormatter={(val) => val.split(':')[0]}
                            />
                            <YAxis stroke="#475569" fontSize={10} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                              labelFormatter={(val) => `Hour: ${val}`}
                              formatter={(val) => [`${val} transactions`, 'Count']}
                            />
                            <Bar dataKey="count" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-44 flex items-center justify-center text-slate-500 text-sm">
                        No transaction data available
                      </div>
                    )}
                  </div>
                </div>

                {/* Contract Interactions */}
                <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                  <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-amber-400" /> Contract Interactions
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-amber-400">{selectedWallet.numberOfCreatedContracts}</p>
                      <p className="text-xs text-slate-500 mt-1">Contracts Created</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                      <p className="text-lg font-bold text-white">{formatEthBalance(selectedWallet.totalEtherSentContracts)}</p>
                      <p className="text-xs text-slate-500 mt-1">Total ETH to Contracts</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                      <p className="text-lg font-bold text-white">{formatEthBalance(selectedWallet.minValueSentToContract)}</p>
                      <p className="text-xs text-slate-500 mt-1">Min to Contract</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                      <p className="text-lg font-bold text-white">{formatEthBalance(selectedWallet.avgValueSentToContract)}</p>
                      <p className="text-xs text-slate-500 mt-1">Avg to Contract</p>
                    </div>
                    <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                      <p className="text-lg font-bold text-white">{formatEthBalance(selectedWallet.maxValSentToContract)}</p>
                      <p className="text-xs text-slate-500 mt-1">Max to Contract</p>
                    </div>
                  </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                  <h3 className="text-base font-semibold text-white mb-4">Recent Transactions</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {walletTxs.length === 0 ? (
                      <p className="text-slate-500 text-center py-8">No transactions found</p>
                    ) : (
                      walletTxs.slice(0, 10).map((tx, i) => {
                        const isSent = tx.isOutgoing !== undefined ? tx.isOutgoing : tx.fromAddress?.toLowerCase() === selectedWallet.address.toLowerCase();
                        return (
                          <div key={i} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-all">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg ${isSent ? 'bg-red-500/20' : 'bg-emerald-500/20'} flex items-center justify-center`}>
                                {isSent ? <TrendingDown className="w-4 h-4 text-red-400" /> : <TrendingUp className="w-4 h-4 text-emerald-400" />}
                              </div>
                              <div>
                                <CopyableAddress address={tx.hash} chars={12} className="text-sm text-slate-300" />
                                <p className="text-xs text-slate-500">
                                  {isSent ? 'To: ' : 'From: '}
                                  <CopyableAddress address={isSent ? tx.toAddress : tx.fromAddress} chars={6} className="text-slate-500" />
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`font-medium ${isSent ? 'text-red-400' : 'text-emerald-400'}`}>
                                {isSent ? '-' : '+'}{formatEthBalance(tx.value)} ETH
                              </span>
                              {tx.asset && tx.asset !== 'ETH' && (
                                <p className="text-xs text-slate-500">{tx.asset}</p>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-12 text-center">
                <Wallet className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-400 mb-2">No Wallet Selected</h3>
                <p className="text-slate-500">Add an address to your watchlist or select one from the sidebar</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBox = ({ label, value, icon, color }) => {
  const colors = {
    purple: 'text-purple-400 bg-purple-500/20',
    red: 'text-red-400 bg-red-500/20',
    emerald: 'text-emerald-400 bg-emerald-500/20',
    cyan: 'text-cyan-400 bg-cyan-500/20',
  };
  return (
    <div className="bg-slate-800/50 rounded-xl p-4">
      <div className={`w-8 h-8 rounded-lg ${colors[color]} flex items-center justify-center mb-3`}>{icon}</div>
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      <p className="text-xl font-bold text-white">{value}</p>
    </div>
  );
};

const MiniStat = ({ label, value, icon }) => (
  <div className="bg-slate-800/50 rounded-lg p-3">
    <div className="flex items-center gap-2 text-slate-400 mb-1">
      {icon}
      <span className="text-xs">{label}</span>
    </div>
    <p className="text-sm font-semibold text-white">{value}</p>
  </div>
);

export default WalletProfileDashboard;
