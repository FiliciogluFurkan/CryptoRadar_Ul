import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, ArrowUpDown, AlertTriangle, CheckCircle, ExternalLink, ChevronLeft, ChevronRight, RefreshCw, Zap } from 'lucide-react';
import { dashboardApi, formatEther, formatAddress, formatGwei } from '../services/api';
import CopyableAddress from '../components/CopyableAddress';

const TransactionsDashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterToken, setFilterToken] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('value');
  const [sortOrder, setSortOrder] = useState('desc');
  const itemsPerPage = 10;

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const data = await dashboardApi.getRecentTransactions(100);
      setTransactions(data);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions
    .filter(tx => {
      // Value 0 olanları filtrele
      const hasValue = tx.value && Number(tx.value) > 0;
      const matchesSearch = !searchTerm || 
        tx.hash?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.fromAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.toAddress?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesToken = filterToken === 'all' || tx.token === filterToken;
      return hasValue && matchesSearch && matchesToken;
    })
    .sort((a, b) => {
      const multiplier = sortOrder === 'asc' ? 1 : -1;
      if (sortBy === 'value') return (Number(b.value || 0) - Number(a.value || 0)) * multiplier;
      if (sortBy === 'gas') return (Number(b.gasPrice || 0) - Number(a.gasPrice || 0)) * multiplier;
      return 0;
    });

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const exportCSV = () => {
    const headers = ['Hash', 'From', 'To', 'Value (ETH)', 'Gas Price (Gwei)', 'Token'];
    const rows = filteredTransactions.map(tx => [
      tx.hash,
      tx.fromAddress,
      tx.toAddress,
      formatEther(tx.value),
      formatGwei(tx.gasPrice),
      tx.token || 'ETH'
    ]);
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    a.click();
  };


  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-white">Transaction Explorer</h1>
            <p className="text-slate-500 text-sm">Browse and analyze blockchain transactions</p>
          </div>
          <button 
            onClick={loadTransactions}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-all"
          >
            <RefreshCw className={`w-4 h-4 text-amber-400 ${loading ? 'animate-spin' : ''}`} />
            <span className="text-slate-300 text-sm">Refresh</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <label className="text-xs text-slate-400 mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  placeholder="Hash or address..."
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-11 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-all"
                />
              </div>
            </div>

            {/* Token Filter */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">Token Type</label>
              <div className="relative">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select
                  value={filterToken}
                  onChange={(e) => { setFilterToken(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-11 pr-4 py-2.5 text-white focus:outline-none focus:border-amber-500 appearance-none cursor-pointer transition-all"
                >
                  <option value="all">All Tokens</option>
                  <option value="ETH">ETH</option>
                  <option value="USDT">USDT</option>
                  <option value="USDC">USDC</option>
                </select>
              </div>
            </div>

            {/* Export */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">Export</label>
              <button 
                onClick={exportCSV}
                className="w-full px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-white transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="text-sm text-slate-400">{filteredTransactions.length} transactions</span>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-800 bg-slate-950/50">
            <div className="col-span-3 text-xs font-medium text-slate-400">Transaction</div>
            <div className="col-span-3 text-xs font-medium text-slate-400">From / To</div>
            <div className="col-span-2 text-xs font-medium text-slate-400 flex items-center gap-1 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('value')}>
              Value <ArrowUpDown className="w-3 h-3" />
            </div>
            <div className="col-span-2 text-xs font-medium text-slate-400 flex items-center gap-1 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('gas')}>
              Gas <ArrowUpDown className="w-3 h-3" />
            </div>
            <div className="col-span-2 text-xs font-medium text-slate-400 text-center">Action</div>
          </div>

          {/* Table Body */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
            </div>
          ) : paginatedTransactions.length === 0 ? (
            <div className="text-center py-16 text-slate-500">No transactions found</div>
          ) : (
            <div className="divide-y divide-slate-800/50">
              {paginatedTransactions.map((tx, i) => (
                <div key={i} className="grid grid-cols-12 gap-4 p-4 hover:bg-slate-800/30 transition-colors">
                  {/* Hash */}
                  <div className="col-span-3">
                    <div className="mb-1">
                      <CopyableAddress address={tx.hash} chars={12} className="text-cyan-400 text-sm" />
                    </div>
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                      <span className="text-xs text-emerald-500">Confirmed</span>
                    </div>
                  </div>

                  {/* Addresses */}
                  <div className="col-span-3 text-xs">
                    <div className="mb-1">
                      <span className="text-slate-500">From: </span>
                      <CopyableAddress address={tx.fromAddress} chars={6} className="text-slate-300" />
                    </div>
                    <div>
                      <span className="text-slate-500">To: </span>
                      <CopyableAddress address={tx.toAddress} chars={6} className="text-slate-300" />
                    </div>
                  </div>

                  {/* Value */}
                  <div className="col-span-2">
                    <div className="text-lg font-semibold text-white">{formatEther(tx.value)}</div>
                    <div className="text-xs text-slate-500">{tx.token || 'ETH'}</div>
                  </div>

                  {/* Gas */}
                  <div className="col-span-2">
                    <div className="text-sm text-slate-300">{formatGwei(tx.gasPrice)} Gwei</div>
                    <div className="text-xs text-slate-500">Limit: {tx.gasLimit?.toLocaleString()}</div>
                  </div>

                  {/* Action */}
                  <div className="col-span-2 flex items-center justify-center">
                    <a 
                      href={`https://etherscan.io/tx/${tx.hash}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-all hover:scale-110"
                    >
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-slate-800 bg-slate-950/50">
              <div className="text-sm text-slate-500">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-400" />
                </button>
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                        currentPage === page 
                          ? 'bg-amber-500 text-white' 
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionsDashboard;