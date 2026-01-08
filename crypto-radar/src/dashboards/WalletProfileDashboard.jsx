import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Wallet, AlertTriangle, TrendingUp, TrendingDown, Clock, Copy, ExternalLink, Search, Shield, RefreshCw, Trash2, CheckCircle } from 'lucide-react';
import { watchlistApi, fraudApi, dashboardApi, formatEther, formatAddress, formatNumber } from '../services/api';

const WalletProfileDashboard = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [walletTxs, setWalletTxs] = useState([]);
  const [fraudResult, setFraudResult] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [adding, setAdding] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadWatchlist();
  }, []);

  useEffect(() => {
    if (selectedWallet) {
      loadWalletTransactions(selectedWallet.address);
    }
  }, [selectedWallet]);

  const loadWatchlist = async () => {
    setLoading(true);
    try {
      const data = await watchlistApi.getAll();
      setWatchlist(data);
      if (data.length > 0 && !selectedWallet) {
        setSelectedWallet(data[0]);
      }
    } catch (error) {
      console.error('Failed to load watchlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadWalletTransactions = async (address) => {
    try {
      const txs = await dashboardApi.getTransactionsByAddress(address);
      setWalletTxs(txs);
    } catch (error) {
      console.error('Failed to load transactions:', error);
      setWalletTxs([]);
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
    } catch (error) {
      console.error('Failed to add address:', error);
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveAddress = async (address) => {
    try {
      await watchlistApi.remove(address);
      await loadWatchlist();
      if (selectedWallet?.address === address) {
        setSelectedWallet(watchlist.length > 1 ? watchlist.find(w => w.address !== address) : null);
      }
    } catch (error) {
      console.error('Failed to remove address:', error);
    }
  };

  const handleFraudCheck = async () => {
    if (!selectedWallet) return;
    setChecking(true);
    setFraudResult(null);
    try {
      const result = await fraudApi.check(selectedWallet.address);
      setFraudResult(result);
    } catch (error) {
      setFraudResult({ error: true, message: 'Fraud check failed' });
    } finally {
      setChecking(false);
    }
  };

  const copyAddress = () => {
    if (selectedWallet) {
      navigator.clipboard.writeText(selectedWallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getRiskColor = (score) => {
    if (score >= 80) return { bg: 'bg-red-500/20', border: 'border-red-500/40', text: 'text-red-400', bar: 'bg-red-500' };
    if (score >= 50) return { bg: 'bg-amber-500/20', border: 'border-amber-500/40', text: 'text-amber-400', bar: 'bg-amber-500' };
    return { bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', text: 'text-emerald-400', bar: 'bg-emerald-500' };
  };

  const tokenDistribution = [
    { name: 'ETH', value: 65, color: '#8b5cf6' },
    { name: 'ERC20', value: 35, color: '#06b6d4' },
  ];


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
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-all"
              />
            </div>
            <button
              onClick={handleAddAddress}
              disabled={adding || !searchInput.trim()}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white font-medium rounded-xl transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-2"
            >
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
                    <div
                      key={wallet.address}
                      onClick={() => setSelectedWallet(wallet)}
                      className={`p-3 rounded-xl cursor-pointer transition-all group ${
                        selectedWallet?.address === wallet.address
                          ? 'bg-purple-500/20 border border-purple-500/40'
                          : 'bg-slate-800/50 border border-transparent hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm text-slate-300">{formatAddress(wallet.address, 8)}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRemoveAddress(wallet.address); }}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 rounded transition-all"
                        >
                          <Trash2 className="w-3 h-3 text-red-400" />
                        </button>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{wallet.totalTransactions} transactions</div>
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
                          <span className="font-mono text-lg text-white">{formatAddress(selectedWallet.address, 10)}</span>
                          <button onClick={copyAddress} className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg transition-all">
                            {copied ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
                          </button>
                          <a href={`https://etherscan.io/address/${selectedWallet.address}`} target="_blank" rel="noopener noreferrer" className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg transition-all">
                            <ExternalLink className="w-4 h-4 text-slate-400" />
                          </a>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Clock className="w-4 h-4" />
                          <span>Last updated: {new Date(selectedWallet.lastUpdated).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={handleFraudCheck}
                      disabled={checking}
                      className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white font-medium rounded-xl transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-2"
                    >
                      {checking ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                      Check Fraud
                    </button>
                  </div>

                  {/* Fraud Result */}
                  {fraudResult && (
                    <div className={`mb-6 p-4 rounded-xl border ${fraudResult.fraud ? 'bg-red-500/10 border-red-500/30' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
                      <div className="flex items-center gap-3">
                        {fraudResult.fraud ? <AlertTriangle className="w-6 h-6 text-red-400" /> : <Shield className="w-6 h-6 text-emerald-400" />}
                        <div>
                          <p className={`font-semibold ${fraudResult.fraud ? 'text-red-400' : 'text-emerald-400'}`}>
                            {fraudResult.fraud ? '⚠️ Potential Fraud Detected' : '✓ Address Appears Safe'}
                          </p>
                          <p className="text-slate-400 text-sm">{fraudResult.message}</p>
                          {fraudResult.fraudProbability !== undefined && (
                            <div className="flex gap-4 mt-2 text-sm">
                              <span className="text-red-400">Fraud: {(fraudResult.fraudProbability * 100).toFixed(1)}%</span>
                              <span className="text-emerald-400">Normal: {(fraudResult.normalProbability * 100).toFixed(1)}%</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatBox label="Total Transactions" value={formatNumber(selectedWallet.totalTransactions)} icon={<TrendingUp className="w-4 h-4" />} color="purple" />
                    <StatBox label="Sent" value={selectedWallet.sentTnx} icon={<TrendingDown className="w-4 h-4" />} color="red" />
                    <StatBox label="Received" value={selectedWallet.receivedTnx} icon={<TrendingUp className="w-4 h-4" />} color="emerald" />
                    <StatBox label="Balance (ETH)" value={formatEther(selectedWallet.totalEtherBalance)} icon={<Wallet className="w-4 h-4" />} color="cyan" />
                  </div>
                </div>


                {/* Charts Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* ETH Flow */}
                  <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-base font-semibold text-white mb-4">ETH Flow</h3>
                    <div className="space-y-4">
                      <div className="bg-slate-800/50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-slate-400 text-sm">Total Sent</span>
                          <TrendingDown className="w-4 h-4 text-red-400" />
                        </div>
                        <p className="text-2xl font-bold text-red-400">{formatEther(selectedWallet.totalEtherSent)} ETH</p>
                        <div className="mt-2 h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-red-500 to-red-400 rounded-full" style={{ width: '60%' }} />
                        </div>
                      </div>
                      <div className="bg-slate-800/50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-slate-400 text-sm">Total Received</span>
                          <TrendingUp className="w-4 h-4 text-emerald-400" />
                        </div>
                        <p className="text-2xl font-bold text-emerald-400">{formatEther(selectedWallet.totalEtherReceived)} ETH</p>
                        <div className="mt-2 h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full" style={{ width: '75%' }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Address Stats */}
                  <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-base font-semibold text-white mb-4">Network Stats</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl">
                        <span className="text-slate-400 text-sm">Unique Sent To</span>
                        <span className="text-white font-medium">{selectedWallet.uniqueSentToAddresses}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl">
                        <span className="text-slate-400 text-sm">Unique Received From</span>
                        <span className="text-white font-medium">{selectedWallet.uniqueReceivedFromAddresses}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl">
                        <span className="text-slate-400 text-sm">Avg Sent Value</span>
                        <span className="text-white font-medium">{formatEther(selectedWallet.avgValSent)} ETH</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl">
                        <span className="text-slate-400 text-sm">Avg Received Value</span>
                        <span className="text-white font-medium">{formatEther(selectedWallet.avgValReceived)} ETH</span>
                      </div>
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
                        const isSent = tx.fromAddress?.toLowerCase() === selectedWallet.address.toLowerCase();
                        return (
                          <div key={i} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-all">
                            <div className="flex items-center gap-3">
                              {isSent ? (
                                <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                                  <TrendingDown className="w-4 h-4 text-red-400" />
                                </div>
                              ) : (
                                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                                </div>
                              )}
                              <div>
                                <span className="font-mono text-sm text-slate-300">{formatAddress(tx.hash, 12)}</span>
                                <p className="text-xs text-slate-500">
                                  {isSent ? 'To: ' : 'From: '}{formatAddress(isSent ? tx.toAddress : tx.fromAddress)}
                                </p>
                              </div>
                            </div>
                            <span className={`font-medium ${isSent ? 'text-red-400' : 'text-emerald-400'}`}>
                              {isSent ? '-' : '+'}{formatEther(tx.value)} ETH
                            </span>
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
      <div className={`w-8 h-8 rounded-lg ${colors[color]} flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      <p className="text-xl font-bold text-white">{value}</p>
    </div>
  );
};

export default WalletProfileDashboard;