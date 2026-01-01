import React, { useState } from 'react';
import {
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { AlertTriangle, Activity, Shield, TrendingUp } from 'lucide-react';

const CryptoRadarDashboard2 = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [timeRange, setTimeRange] = useState('24h');

  const fraudAlerts = [
    { id: 1, hash: '0x1a2b3c...', severity: 'high', type: 'Anomalous Value', value: '15.4 ETH', time: '2 mins ago', zScore: 4.2 },
    { id: 2, hash: '0x4d5e6f...', severity: 'medium', type: 'Gas Price Spike', value: '0.8 ETH', time: '5 mins ago', zScore: 3.1 },
    { id: 3, hash: '0x7g8h9i...', severity: 'critical', type: 'Suspected Wash Trading', value: '50.2 ETH', time: '12 mins ago', zScore: 5.8 },
    { id: 4, hash: '0x0j1k2l...', severity: 'medium', type: 'Contract Interaction Pattern', value: '3.2 ETH', time: '18 mins ago', zScore: 2.9 },
  ];

  const blockStats = [
    { block: '18234567', txCount: 245, avgGas: '42.3', suspicious: 12, time: '12s ago' },
    { block: '18234566', txCount: 189, avgGas: '38.1', suspicious: 3, time: '24s ago' },
    { block: '18234565', txCount: 312, avgGas: '45.7', suspicious: 8, time: '36s ago' },
    { block: '18234564', txCount: 276, avgGas: '41.2', suspicious: 15, time: '48s ago' },
  ];

  const gasAnalysis = [
    { time: '00:00', avgGas: 35, baseFee: 25, maxFee: 45 },
    { time: '04:00', avgGas: 28, baseFee: 22, maxFee: 38 },
    { time: '08:00', avgGas: 52, baseFee: 38, maxFee: 68 },
    { time: '12:00', avgGas: 48, baseFee: 35, maxFee: 62 },
    { time: '16:00', avgGas: 41, baseFee: 30, maxFee: 55 },
    { time: '20:00', avgGas: 38, baseFee: 28, maxFee: 50 },
  ];

  const anomalyData = [
    { value: 0.5, gasPrice: 35, normal: true },
    { value: 1.2, gasPrice: 42, normal: true },
    { value: 0.8, gasPrice: 38, normal: true },
    { value: 15.4, gasPrice: 125, normal: false },
    { value: 2.1, gasPrice: 45, normal: true },
    { value: 0.3, gasPrice: 32, normal: true },
    { value: 50.2, gasPrice: 88, normal: false },
    { value: 1.5, gasPrice: 40, normal: true },
    { value: 0.9, gasPrice: 36, normal: true },
  ];

  const stats = [
    { label: 'Total Transactions', value: '24,567', change: '+12%', icon: Activity },
    { label: 'Suspicious Activity', value: '127', change: '+8%', icon: AlertTriangle },
    { label: 'Blocks Analyzed', value: '1,834', change: '+15%', icon: Shield },
    { label: 'Avg Gas Price', value: '42 Gwei', change: '-5%', icon: TrendingUp },
  ];

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-900/40 border-red-800/50 text-red-300';
      case 'high': return 'bg-orange-900/40 border-orange-800/50 text-orange-300';
      case 'medium': return 'bg-yellow-900/40 border-yellow-800/50 text-yellow-300';
      default: return 'bg-slate-800 border-slate-700 text-slate-300';
    }
  };

  const getSeverityDot = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-slate-500';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
              <Shield className="w-5 h-5 text-slate-400" />
            </div>
            <div>
              <h1 className="text-xl font-medium text-slate-100">Crypto Radar</h1>
              <p className="text-xs text-slate-500">Fraud detection and gas monitoring</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
              <span>Live</span>
            </div>
            
            <div className="flex bg-slate-900 border border-slate-800 rounded p-0.5">
              {['1h', '24h', '7d', '30d'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 text-xs rounded transition ${
                    timeRange === range ? 'bg-slate-700 text-slate-200' : 'text-slate-500'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex bg-slate-900 border border-slate-800 rounded p-0.5">
            {['overview', 'alerts', 'gas'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 text-sm rounded transition ${
                  activeTab === tab ? 'bg-slate-700 text-slate-200' : 'text-slate-500'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500">Model v2.3</span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-slate-900 border border-slate-800 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded bg-slate-800 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-slate-400" />
                  </div>
                  <span className="text-xs text-slate-500">{stat.change}</span>
                </div>
                <div className="text-2xl font-medium mb-1">{stat.value}</div>
                <div className="text-xs text-slate-500">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* Left Column */}
          <div className="xl:col-span-2 space-y-6">
            
            {/* Alerts */}
            {(activeTab === 'overview' || activeTab === 'alerts') && (
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-medium">Fraud Alerts</h2>
                  <button className="text-xs px-3 py-1 rounded bg-slate-800 text-slate-400 border border-slate-700">
                    Explorer
                  </button>
                </div>

                <div className="space-y-2">
                  {fraudAlerts.map((alert) => (
                    <button
                      key={alert.id}
                      onClick={() => setSelectedTransaction(alert)}
                      className="w-full text-left"
                    >
                      <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3 hover:border-slate-700 transition">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2">
                            <div className={`mt-1 w-2 h-2 rounded-full ${getSeverityDot(alert.severity)}`} />
                            <div>
                              <div className="font-mono text-xs text-slate-400">{alert.hash}</div>
                              <div className="mt-1 text-xs text-slate-500">{alert.time} • {alert.type}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium">{alert.value}</div>
                            <div className="text-xs text-slate-500">z: {alert.zScore}</div>
                          </div>
                        </div>
                        <div className="mt-2 flex gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded border ${getSeverityColor(alert.severity)}`}>
                            {alert.severity}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Gas Chart */}
            {(activeTab === 'overview' || activeTab === 'gas') && (
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
                <h2 className="text-base font-medium mb-4">Gas Prices</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={gasAnalysis}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="time" stroke="#64748b" style={{ fontSize: '11px' }} />
                      <YAxis stroke="#64748b" style={{ fontSize: '11px' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid #1e293b',
                          borderRadius: '6px',
                          fontSize: '11px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line type="monotone" dataKey="avgGas" stroke="#64748b" strokeWidth={1.5} dot={false} />
                      <Line type="monotone" dataKey="baseFee" stroke="#475569" strokeWidth={1.5} dot={false} />
                      <Line type="monotone" dataKey="maxFee" stroke="#94a3b8" strokeWidth={1.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Anomaly Scatter */}
            {(activeTab === 'overview' || activeTab === 'gas') && (
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
                <h2 className="text-base font-medium mb-4">Transaction Analysis</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="value" stroke="#64748b" style={{ fontSize: '11px' }} />
                      <YAxis dataKey="gasPrice" stroke="#64748b" style={{ fontSize: '11px' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid #1e293b',
                          borderRadius: '6px',
                          fontSize: '11px',
                        }}
                      />
                      <Scatter data={anomalyData}>
                        {anomalyData.map((entry, i) => (
                          <Cell key={i} fill={entry.normal ? '#64748b' : '#ef4444'} />
                        ))}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 flex items-center justify-center gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-slate-600 rounded-full" />
                    <span className="text-slate-400">Normal</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span className="text-slate-400">Suspicious</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            
            {/* Recent Blocks */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
              <h2 className="text-base font-medium mb-4">Recent Blocks</h2>
              <div className="space-y-2">
                {blockStats.map((block, idx) => (
                  <div key={idx} className="border border-slate-800 bg-slate-950/50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-xs font-mono text-slate-400">#{block.block}</div>
                      <div className="text-xs text-slate-500">{block.time}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                      <div>
                        <div className="text-slate-500">Transactions</div>
                        <div className="font-medium">{block.txCount}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">Gas</div>
                        <div className="font-medium">{block.avgGas}</div>
                      </div>
                    </div>
                    {block.suspicious > 0 && (
                      <div className="pt-2 border-t border-slate-800 text-xs text-orange-400">
                        {block.suspicious} suspicious
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Transaction */}
            {selectedTransaction && (
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
                <h2 className="text-base font-medium mb-4">Details</h2>
                <div className="space-y-3 text-sm">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">Hash</div>
                    <div className="font-mono text-xs text-slate-300">{selectedTransaction.hash}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-1">Type</div>
                    <div>{selectedTransaction.type}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Value</div>
                      <div className="font-medium">{selectedTransaction.value}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 mb-1">Z-Score</div>
                      <div className="font-medium">{selectedTransaction.zScore}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-1">Severity</div>
                    <span className={`text-xs px-2 py-1 rounded border ${getSeverityColor(selectedTransaction.severity)}`}>
                      {selectedTransaction.severity}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* AI Status */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
              <h2 className="text-base font-medium mb-4">Detection Status</h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Accuracy</span>
                  <span className="font-medium">98.4%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-1.5 rounded-full bg-slate-600" style={{ width: '98.4%' }} />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Analyzed</span>
                  <span>24,567</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Detected</span>
                  <span>127</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default CryptoRadarDashboard2;