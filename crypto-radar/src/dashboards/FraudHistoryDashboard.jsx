import React, { useState, useEffect } from 'react';
import { 
  History, Shield, AlertTriangle, Search, RefreshCw, ChevronLeft, ChevronRight,
  TrendingUp, TrendingDown, Filter, Calendar, Download, CheckCircle, XCircle
} from 'lucide-react';
import { fraudHistoryApi, formatNumber, timeAgo } from '../services/api';
import CopyableAddress from '../components/CopyableAddress';

const FraudHistoryDashboard = () => {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filter, setFilter] = useState('all'); // all, fraud, safe
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => { loadData(); }, [currentPage]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [historyData, statsData] = await Promise.all([
        fraudHistoryApi.getAll(currentPage, 15),
        fraudHistoryApi.getStats()
      ]);
      setHistory(historyData.content || []);
      setTotalPages(historyData.totalPages || 0);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(h => {
    const matchesFilter = filter === 'all' || 
      (filter === 'fraud' && h.isFraud) || 
      (filter === 'safe' && !h.isFraud);
    const matchesSearch = !searchTerm || 
      h.address?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getRiskColor = (score) => {
    if (score >= 70) return 'text-red-400 bg-red-500/20';
    if (score >= 40) return 'text-amber-400 bg-amber-500/20';
    if (score >= 20) return 'text-cyan-400 bg-cyan-500/20';
    return 'text-emerald-400 bg-emerald-500/20';
  };

  const exportCSV = () => {
    const headers = ['Address', 'Checked At', 'Is Fraud', 'Risk Score', 'Fraud Probability', 'Message'];
    const rows = filteredHistory.map(h => [
      h.address, new Date(h.checkedAt).toISOString(), h.isFraud, h.riskScore,
      h.fraudProbability?.toFixed(4), h.message
    ]);
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'fraud_history.csv'; a.click();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <History className="w-6 h-6 text-purple-400" />
              Fraud Check History
            </h1>
            <p className="text-slate-500 text-sm">Track all fraud detection results and risk score changes</p>
          </div>
          <button onClick={loadData} disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg">
            <RefreshCw className={`w-4 h-4 text-purple-400 ${loading ? 'animate-spin' : ''}`} />
            <span className="text-slate-300 text-sm">Refresh</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard icon={<History className="w-4 h-4" />} label="Total Checks" 
            value={formatNumber(stats?.totalChecks || 0)} color="purple" />
          <StatCard icon={<XCircle className="w-4 h-4" />} label="Fraud Detected" 
            value={formatNumber(stats?.fraudCount || 0)} color="red" />
          <StatCard icon={<CheckCircle className="w-4 h-4" />} label="Safe" 
            value={formatNumber(stats?.safeCount || 0)} color="emerald" />
          <StatCard icon={<TrendingUp className="w-4 h-4" />} label="Detection Rate" 
            value={stats?.totalChecks > 0 ? `${((stats?.fraudCount / stats?.totalChecks) * 100).toFixed(1)}%` : '0%'} 
            color="amber" />
        </div>

        {/* Filters */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by address..."
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-11 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500" />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500" />
              <select value={filter} onChange={(e) => setFilter(e.target.value)}
                className="bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-purple-500">
                <option value="all">All Results</option>
                <option value="fraud">Fraud Only</option>
                <option value="safe">Safe Only</option>
              </select>
            </div>
            <button onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-white">
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        {/* History Table */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-800 bg-slate-950/50">
            <div className="col-span-3 text-xs font-medium text-slate-400">Address</div>
            <div className="col-span-2 text-xs font-medium text-slate-400">Checked</div>
            <div className="col-span-2 text-xs font-medium text-slate-400">Result</div>
            <div className="col-span-2 text-xs font-medium text-slate-400">Risk Score</div>
            <div className="col-span-3 text-xs font-medium text-slate-400">Risk Factors</div>
          </div>

          {/* Table Body */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No fraud checks found</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/50">
              {filteredHistory.map((h, i) => {
                const riskFactors = h.riskFactors ? JSON.parse(h.riskFactors) : [];
                return (
                  <div key={i} className="grid grid-cols-12 gap-4 p-4 hover:bg-slate-800/30 transition-colors">
                    <div className="col-span-3">
                      <CopyableAddress address={h.address} chars={10} className="text-sm text-purple-400" />
                    </div>
                    <div className="col-span-2">
                      <p className="text-sm text-slate-300">{timeAgo(h.checkedAt)}</p>
                      <p className="text-xs text-slate-500">{new Date(h.checkedAt).toLocaleDateString()}</p>
                    </div>
                    <div className="col-span-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        h.isFraud ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {h.isFraud ? <XCircle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                        {h.isFraud ? 'Fraud' : 'Safe'}
                      </span>
                      {h.fraudProbability && (
                        <p className="text-xs text-slate-500 mt-1">{(h.fraudProbability * 100).toFixed(1)}% prob</p>
                      )}
                    </div>
                    <div className="col-span-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-lg text-sm font-bold ${getRiskColor(h.riskScore)}`}>
                        {h.riskScore}/100
                      </span>
                    </div>
                    <div className="col-span-3">
                      {riskFactors.length > 0 ? (
                        <div className="space-y-1">
                          {riskFactors.slice(0, 2).map((f, j) => (
                            <p key={j} className="text-xs text-slate-400 truncate" title={f}>• {f}</p>
                          ))}
                          {riskFactors.length > 2 && (
                            <p className="text-xs text-slate-500">+{riskFactors.length - 2} more</p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">No risk factors</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-slate-800 bg-slate-950/50">
              <div className="text-sm text-slate-500">Page {currentPage + 1} of {totalPages}</div>
              <div className="flex items-center gap-2">
                <button onClick={() => setCurrentPage(Math.max(0, currentPage - 1))} disabled={currentPage === 0}
                  className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg disabled:opacity-50">
                  <ChevronLeft className="w-4 h-4 text-slate-400" />
                </button>
                <button onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))} disabled={currentPage >= totalPages - 1}
                  className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg disabled:opacity-50">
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

const StatCard = ({ icon, label, value, color }) => {
  const colors = {
    purple: 'border-purple-500/30 text-purple-400',
    red: 'border-red-500/30 text-red-400',
    emerald: 'border-emerald-500/30 text-emerald-400',
    amber: 'border-amber-500/30 text-amber-400',
  };
  return (
    <div className={`bg-slate-900/50 border ${colors[color].split(' ')[0]} rounded-xl p-4`}>
      <div className={`${colors[color].split(' ')[1]} mb-2`}>{icon}</div>
      <p className="text-xl font-bold text-white">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
};

export default FraudHistoryDashboard;
