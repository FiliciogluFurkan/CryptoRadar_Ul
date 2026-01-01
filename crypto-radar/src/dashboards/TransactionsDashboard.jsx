import React, { useState } from 'react';
import { Search, Filter, Download, ArrowUpDown, AlertTriangle, CheckCircle, Clock, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';

const TransactionsDashboard = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('time');
  const [sortOrder, setSortOrder] = useState('desc');
  const itemsPerPage = 10;

  const transactions = [
    {
      id: 1,
      hash: '0xa7f3b2c8d9e1f4a5b6c7d8e9f0a1b2c3',
      from: '0x742d35Cc6634C0532925a3b844Bc9e7595f0a8d',
      to: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
      value: '47.3',
      token: 'ETH',
      gasPrice: 125,
      timestamp: Date.now() - 45000,
      risk: 95,
      riskType: 'Critical',
      pattern: 'Circular Trading',
      status: 'confirmed',
      blockNumber: 18234567
    },
    {
      id: 2,
      hash: '0x3bd7e1a2b3c4d5e6f7a8b9c0d1e2f3a4',
      from: '0x9c3e45Cc6634C0532925a3b844Bc9e7595f0abc',
      to: '0x8e7d40a85d5aF5bf1D1762F925BDADdC4201F123',
      value: '2.8',
      token: 'ETH',
      gasPrice: 88,
      timestamp: Date.now() - 120000,
      risk: 78,
      riskType: 'High',
      pattern: 'Gas Price Spike',
      status: 'confirmed',
      blockNumber: 18234565
    },
    {
      id: 3,
      hash: '0x5f2c9a4b3e1d6f8a7c5b4d9e8f1a2b3c',
      from: '0x2d4e15Cc6634C0532925a3b844Bc9e7595f0def',
      to: '0x6a1f30a85d5aF5bf1D1762F925BDADdC4201F456',
      value: '156.7',
      token: 'ETH',
      gasPrice: 92,
      timestamp: Date.now() - 190000,
      risk: 88,
      riskType: 'Critical',
      pattern: 'High Frequency Trading',
      status: 'confirmed',
      blockNumber: 18234560
    },
    {
      id: 4,
      hash: '0x8c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f',
      from: '0x5e7c25Cc6634C0532925a3b844Bc9e7595f0ghi',
      to: '0x3f8e60a85d5aF5bf1D1762F925BDADdC4201F789',
      value: '12.5',
      token: 'ETH',
      gasPrice: 45,
      timestamp: Date.now() - 300000,
      risk: 45,
      riskType: 'Medium',
      pattern: 'Normal Activity',
      status: 'confirmed',
      blockNumber: 18234555
    },
    {
      id: 5,
      hash: '0x9d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a',
      from: '0x7f9d35Cc6634C0532925a3b844Bc9e7595f0jkl',
      to: '0x4g9f70a85d5aF5bf1D1762F925BDADdC4201F012',
      value: '0.8',
      token: 'USDT',
      gasPrice: 52,
      timestamp: Date.now() - 450000,
      risk: 22,
      riskType: 'Low',
      pattern: 'Standard Transfer',
      status: 'confirmed',
      blockNumber: 18234550
    },
    {
      id: 6,
      hash: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
      from: '0x8g0e45Cc6634C0532925a3b844Bc9e7595f0mno',
      to: '0x5h1g80a85d5aF5bf1D1762F925BDADdC4201F345',
      value: '89.2',
      token: 'ETH',
      gasPrice: 110,
      timestamp: Date.now() - 600000,
      risk: 82,
      riskType: 'High',
      pattern: 'Wash Trading',
      status: 'confirmed',
      blockNumber: 18234545
    },
    {
      id: 7,
      hash: '0x2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e',
      from: '0x9h1f55Cc6634C0532925a3b844Bc9e7595f0pqr',
      to: '0x6i2h90a85d5aF5bf1D1762F925BDADdC4201F678',
      value: '5.4',
      token: 'USDC',
      gasPrice: 38,
      timestamp: Date.now() - 750000,
      risk: 15,
      riskType: 'Low',
      pattern: 'Normal Activity',
      status: 'confirmed',
      blockNumber: 18234540
    },
    {
      id: 8,
      hash: '0x3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f',
      from: '0x0i2g65Cc6634C0532925a3b844Bc9e7595f0stu',
      to: '0x7j3i00a85d5aF5bf1D1762F925BDADdC4201F901',
      value: '234.8',
      token: 'ETH',
      gasPrice: 145,
      timestamp: Date.now() - 900000,
      risk: 91,
      riskType: 'Critical',
      pattern: 'Suspicious Volume',
      status: 'confirmed',
      blockNumber: 18234535
    },
  ];

  const getRiskColor = (risk) => {
    if (risk >= 80) return { bg: 'bg-red-900/30', border: 'border-red-800/50', text: 'text-red-400' };
    if (risk >= 60) return { bg: 'bg-orange-900/30', border: 'border-orange-800/50', text: 'text-orange-400' };
    if (risk >= 40) return { bg: 'bg-yellow-900/30', border: 'border-yellow-800/50', text: 'text-yellow-400' };
    return { bg: 'bg-green-900/30', border: 'border-green-800/50', text: 'text-green-400' };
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

  const filteredTransactions = transactions
    .filter(tx => {
      const matchesSearch = tx.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           tx.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           tx.to.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRisk = filterRisk === 'all' || 
                         (filterRisk === 'critical' && tx.risk >= 80) ||
                         (filterRisk === 'high' && tx.risk >= 60 && tx.risk < 80) ||
                         (filterRisk === 'medium' && tx.risk >= 40 && tx.risk < 60) ||
                         (filterRisk === 'low' && tx.risk < 40);
      const matchesType = filterType === 'all' || tx.token === filterType;
      return matchesSearch && matchesRisk && matchesType;
    })
    .sort((a, b) => {
      const multiplier = sortOrder === 'asc' ? 1 : -1;
      if (sortBy === 'time') return (b.timestamp - a.timestamp) * multiplier;
      if (sortBy === 'risk') return (b.risk - a.risk) * multiplier;
      if (sortBy === 'value') return (parseFloat(b.value) - parseFloat(a.value)) * multiplier;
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-medium text-slate-100 mb-1">Transaction Explorer</h1>
          <p className="text-sm text-slate-500">Advanced transaction analysis and filtering</p>
        </div>

        {/* Filters Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Search */}
            <div className="md:col-span-2">
              <label className="text-xs text-slate-400 mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Hash or address..."
                  className="w-full bg-slate-950 border border-slate-800 rounded px-10 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-slate-700"
                />
              </div>
            </div>

            {/* Risk Filter */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">Risk Level</label>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select
                  value={filterRisk}
                  onChange={(e) => setFilterRisk(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-slate-700 appearance-none cursor-pointer"
                >
                  <option value="all">All Risks</option>
                  <option value="critical">Critical (80+)</option>
                  <option value="high">High (60-79)</option>
                  <option value="medium">Medium (40-59)</option>
                  <option value="low">Low (&lt;40)</option>
                </select>
              </div>
            </div>

            {/* Token Filter */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">Token Type</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-slate-700 appearance-none cursor-pointer"
              >
                <option value="all">All Tokens</option>
                <option value="ETH">ETH</option>
                <option value="USDT">USDT</option>
                <option value="USDC">USDC</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-800">
            <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded text-sm transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <div className="text-sm text-slate-500">
              {filteredTransactions.length} transactions
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-800 bg-slate-950">
            <div className="col-span-3 text-xs font-medium text-slate-400 flex items-center gap-2 cursor-pointer" onClick={() => handleSort('time')}>
              Transaction
              <ArrowUpDown className="w-3 h-3" />
            </div>
            <div className="col-span-2 text-xs font-medium text-slate-400">From/To</div>
            <div className="col-span-2 text-xs font-medium text-slate-400 flex items-center gap-2 cursor-pointer" onClick={() => handleSort('value')}>
              Value
              <ArrowUpDown className="w-3 h-3" />
            </div>
            <div className="col-span-2 text-xs font-medium text-slate-400 flex items-center gap-2 cursor-pointer" onClick={() => handleSort('risk')}>
              Risk
              <ArrowUpDown className="w-3 h-3" />
            </div>
            <div className="col-span-2 text-xs font-medium text-slate-400">Pattern</div>
            <div className="col-span-1 text-xs font-medium text-slate-400 text-center">Action</div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-slate-800">
            {paginatedTransactions.map((tx) => {
              const colors = getRiskColor(tx.risk);
              return (
                <div key={tx.id} className="grid grid-cols-12 gap-4 p-4 hover:bg-slate-800/50 transition-colors">
                  
                  {/* Transaction Info */}
                  <div className="col-span-3">
                    <div className="font-mono text-slate-400 text-sm mb-1 truncate">
                      {tx.hash.substring(0, 20)}...
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{getTimeAgo(tx.timestamp)}</span>
                      <span>•</span>
                      <span>#{tx.blockNumber}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <CheckCircle className="w-3 h-3 text-green-500" />
                      <span className="text-xs text-green-500">Confirmed</span>
                    </div>
                  </div>

                  {/* Addresses */}
                  <div className="col-span-2 text-xs">
                    <div className="mb-2">
                      <div className="text-slate-500 mb-0.5">From:</div>
                      <div className="font-mono text-slate-400 truncate">{tx.from.substring(0, 12)}...</div>
                    </div>
                    <div>
                      <div className="text-slate-500 mb-0.5">To:</div>
                      <div className="font-mono text-slate-400 truncate">{tx.to.substring(0, 12)}...</div>
                    </div>
                  </div>

                  {/* Value */}
                  <div className="col-span-2">
                    <div className="text-xl font-medium text-slate-200 mb-1">
                      {tx.value}
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-400">{tx.token}</span>
                      <span className="text-slate-600">Gas: {tx.gasPrice}</span>
                    </div>
                  </div>

                  {/* Risk */}
                  <div className="col-span-2">
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 ${colors.bg} border ${colors.border} rounded mb-1`}>
                      <AlertTriangle className={`w-3 h-3 ${colors.text}`} />
                      <span className={`text-sm font-medium ${colors.text}`}>{tx.risk}%</span>
                    </div>
                    <div className="text-xs text-slate-500">{tx.riskType}</div>
                  </div>

                  {/* Pattern */}
                  <div className="col-span-2">
                    <div className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded">
                      <div className="text-sm text-slate-300">{tx.pattern}</div>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="col-span-1 flex items-center justify-center">
                    <button className="p-2 bg-slate-800 hover:bg-slate-700 rounded transition-colors">
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between p-4 border-t border-slate-800 bg-slate-950">
            <div className="text-sm text-slate-500">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionsDashboard;