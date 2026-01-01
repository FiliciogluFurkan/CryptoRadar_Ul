import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, AreaChart, Area, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie 
} from 'recharts';
import { 
  Zap, Radio, Scan, AlertOctagon, Eye, Target, 
  Activity, ShieldCheck, ShieldAlert, MoreHorizontal, Bell 
} from 'lucide-react';

const CryptoRadarDashboard = () => {
  const [scanAngle, setScanAngle] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState('live');

  useEffect(() => {
    const scanInterval = setInterval(() => {
      setScanAngle(prev => (prev + 2) % 360);
    }, 40);

    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(scanInterval);
      clearInterval(timeInterval);
    };
  }, []);

  const threatLevels = [
    { threat: 'Wash Trading', value: 85, full: 100 },
    { threat: 'Gas Manip.', value: 62, full: 100 },
    { threat: 'Value Anom.', value: 78, full: 100 },
    { threat: 'Pattern', value: 45, full: 100 },
    { threat: 'Spam', value: 33, full: 100 },
  ];

  const liveThreats = [
    { id: 1, hash: '0xa7f...29c', risk: 95, type: 'Critical Pattern', value: '47.3 ETH', from: '0x742...a8d', time: 'Just now', status: 'Blocked' },
    { id: 2, hash: '0x3bd...7e1', risk: 78, type: 'Anomalous Gas', value: '2.8 ETH', from: '0x9c3...5fa', time: '2m ago', status: 'Flagged' },
    { id: 3, hash: '0x5f2...a4b', risk: 45, type: 'Suspicious Vol', value: '156.7 ETH', from: '0x2d4...9c8', time: '5m ago', status: 'Review' },
    { id: 4, hash: '0x1c2...b3a', risk: 92, type: 'Flash Loan', value: '890.0 ETH', from: '0x8b1...1a2', time: '8m ago', status: 'Blocked' },
  ];

  const networkActivity = [
    { time: '00:00', normal: 850, suspicious: 45 },
    { time: '04:00', normal: 620, suspicious: 28 },
    { time: '08:00', normal: 1240, suspicious: 89 },
    { time: '12:00', normal: 1580, suspicious: 124 },
    { time: '16:00', normal: 1350, suspicious: 98 },
    { time: '20:00', normal: 980, suspicious: 67 },
    { time: '23:59', normal: 1100, suspicious: 75 },
  ];

  const riskDistribution = [
    { name: 'Safe', value: 65, color: '#10b981' },
    { name: 'Warning', value: 25, color: '#f59e0b' },
    { name: 'Critical', value: 10, color: '#f43f5e' },
  ];

  const getRiskColor = (risk) => {
    if (risk >= 90) return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
    if (risk >= 50) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 font-sans">
      
      <nav className="border-b border-slate-800 bg-slate-950 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scan className="w-5 h-5 text-slate-400" />
            <span className="font-medium text-base text-slate-200">CryptoRadar</span>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
              <span>Online</span>
            </div>
            <Bell className="w-4 h-4 text-slate-500 cursor-pointer" />
            <div className="w-7 h-7 rounded bg-slate-800 border border-slate-700"></div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="md:col-span-2">
            <h1 className="text-xl font-medium text-slate-100 mb-1">Dashboard</h1>
            <p className="text-slate-500 text-sm">Transaction monitoring and pattern detection</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">24h Volume</div>
            <div className="text-lg font-medium text-slate-200">24,567 ETH</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">Threats Blocked</div>
            <div className="text-lg font-medium text-slate-200">127</div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          
          <div className="col-span-12 lg:col-span-3 space-y-6">
            
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
              <h3 className="text-sm font-medium text-slate-300 mb-4">Threat Vector</h3>
              
              <div className="relative h-64 w-full flex items-center justify-center">
                <div className="absolute inset-0 flex items-center justify-center">
                   <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={threatLevels}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="threat" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <Radar name="Mike" dataKey="value" stroke="#64748b" strokeWidth={1.5} fill="#475569" fillOpacity={0.15} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="absolute inset-0 pointer-events-none rounded-full" 
                      style={{
                        background: `conic-gradient(from ${scanAngle}deg, transparent 70%, rgba(71, 85, 105, 0.1) 100%)`,
                        maskImage: 'radial-gradient(circle, transparent 30%, black 70%)'
                      }}>
                 </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
               <h3 className="text-sm font-medium text-slate-300 mb-4">Risk Distribution</h3>
               <div className="flex items-center gap-4">
                  <div className="w-1/2 h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={riskDistribution} innerRadius={35} outerRadius={50} paddingAngle={3} dataKey="value">
                          {riskDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="w-1/2 space-y-2">
                    {riskDistribution.map((item) => (
                      <div key={item.name} className="flex items-center gap-2 text-xs">
                        <div className="w-2 h-2 rounded-sm" style={{backgroundColor: item.color}}></div>
                        <span className="text-slate-400">{item.name}</span>
                        <span className="ml-auto font-medium text-slate-300">{item.value}%</span>
                      </div>
                    ))}
                  </div>
               </div>
             </div>
          </div>

          <div className="col-span-12 lg:col-span-6">
            <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden h-full flex flex-col">
              <div className="p-5 border-b border-slate-800 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-medium text-slate-200">Live Feed</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Real-time transaction scanner</p>
                </div>
                <div className="flex bg-slate-800 rounded p-0.5 gap-0.5">
                  <button onClick={() => setActiveTab('live')} className={`px-3 py-1 text-xs font-medium rounded transition-all ${activeTab === 'live' ? 'bg-slate-700 text-slate-200' : 'text-slate-500'}`}>Live</button>
                  <button onClick={() => setActiveTab('history')} className={`px-3 py-1 text-xs font-medium rounded transition-all ${activeTab === 'history' ? 'bg-slate-700 text-slate-200' : 'text-slate-500'}`}>History</button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {liveThreats.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-slate-800/70 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium ${item.risk > 80 ? 'bg-red-900/30 text-red-400 border border-red-800/50' : 'bg-amber-900/30 text-amber-400 border border-amber-800/50'}`}>
                        {item.risk}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-medium text-slate-200">{item.type}</span>
                          <span className="text-xs font-mono text-slate-600">{item.hash}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                           <span className="font-mono">{item.from}</span>
                           <span>•</span>
                           <span>{item.time}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-sm font-medium text-slate-300 mb-1">{item.value}</div>
                      <div className={`text-[10px] font-medium uppercase tracking-wide ${
                        item.status === 'Blocked' ? 'text-red-400' : 'text-amber-400'
                      }`}>
                        {item.status}
                      </div>
                    </div>
                  </div>
                ))}
                
                {[1,2,3].map((i) => (
                   <div key={`fake-${i}`} className="flex items-center justify-between p-3 rounded-lg opacity-30">
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded bg-slate-800"></div>
                         <div className="space-y-1.5">
                            <div className="h-2 w-24 bg-slate-800 rounded"></div>
                            <div className="h-2 w-32 bg-slate-800 rounded"></div>
                         </div>
                      </div>
                   </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-3 space-y-6">
             <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 h-full">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-slate-300">Network Load</h3>
                </div>
                
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={networkActivity}>
                      <defs>
                        <linearGradient id="colorNormal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#64748b" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#64748b" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorSus" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="time" hide />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '6px', fontSize: '11px' }}
                        itemStyle={{ color: '#cbd5e1' }}
                      />
                      <Area type="monotone" dataKey="normal" stroke="#64748b" strokeWidth={1.5} fillOpacity={1} fill="url(#colorNormal)" />
                      <Area type="monotone" dataKey="suspicious" stroke="#f59e0b" strokeWidth={1.5} fillOpacity={1} fill="url(#colorSus)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="p-3 bg-slate-950/50 rounded border border-slate-800">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-slate-500">AI Confidence</span>
                      <span className="text-slate-300 font-medium">98.4%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded h-1.5">
                      <div className="bg-slate-600 h-1.5 rounded" style={{ width: '98%' }}></div>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-slate-950/50 rounded border border-slate-800">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-slate-500">False Positives</span>
                      <span className="text-slate-300 font-medium">0.12%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded h-1.5">
                      <div className="bg-slate-600 h-1.5 rounded" style={{ width: '12%' }}></div>
                    </div>
                  </div>
                </div>

             </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default CryptoRadarDashboard;