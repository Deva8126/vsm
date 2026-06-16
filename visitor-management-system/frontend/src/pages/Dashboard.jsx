import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  DoorOpen, 
  LogOut, 
  TrendingUp, 
  UserCheck, 
  Loader2, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/visitors/stats');
      setStats(response.data);
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
      setError('Could not connect to VMS API. Please verify server status.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-brand-600" size={32} />
        <p className="text-slate-500 font-semibold text-sm">Aggregating telemetry logs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="text-red-500 mb-4" size={48} />
        <h3 className="text-lg font-bold text-slate-800">Connection Failed</h3>
        <p className="text-slate-500 max-w-sm mt-1 text-sm">{error}</p>
        <button
          onClick={fetchStats}
          className="mt-6 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow transition-colors"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { summary, dailyTrends, mostVisitedHosts } = stats || {
    summary: { todayVisitors: 0, currentInside: 0, exitedVisitors: 0, totalLogCount: 0 },
    dailyTrends: [],
    mostVisitedHosts: []
  };

  const statCards = [
    {
      title: "Today's Visitors",
      value: summary.todayVisitors,
      icon: Calendar,
      color: "bg-blue-500 text-blue-500 border-blue-100",
      bgLight: "bg-blue-50"
    },
    {
      title: "Active Inside",
      value: summary.currentInside,
      icon: UserCheck,
      color: "bg-emerald-500 text-emerald-500 border-emerald-100",
      bgLight: "bg-emerald-50"
    },
    {
      title: "Checked Out",
      value: summary.exitedVisitors,
      icon: LogOut,
      color: "bg-slate-500 text-slate-500 border-slate-100",
      bgLight: "bg-slate-100"
    },
    {
      title: "Total Logged",
      value: summary.totalLogCount,
      icon: Users,
      color: "bg-brand-600 text-brand-600 border-brand-100",
      bgLight: "bg-brand-50"
    }
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Page Title Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Security Command</h2>
        <p className="text-slate-500 text-sm mt-0.5">Real-time gate traffic telemetries and metrics.</p>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div key={i} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{c.title}</p>
                  <h4 className="text-3xl font-black text-slate-900 mt-2">{c.value}</h4>
                </div>
                <div className={`p-3 rounded-xl ${c.bgLight} ${c.color.split(' ')[1]}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Visitor Trends</h3>
              <p className="text-xs text-slate-400">Daily entry frequencies recorded over active days.</p>
            </div>
            <div className="flex items-center gap-1.5 bg-brand-50 text-brand-700 px-2.5 py-1 rounded-lg text-xs font-bold">
              <TrendingUp size={14} />
              Live Feed
            </div>
          </div>

          <div className="h-64 w-full">
            {dailyTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0e8fe3" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#0e8fe3" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                    labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#0e8fe3" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center border border-dashed border-slate-200 rounded-xl">
                <p className="text-slate-400 text-xs font-medium">No trend records logged yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Most Visited Hosts Ranking Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-base">Most Visited Hosts</h3>
            <p className="text-xs text-slate-400 mb-6">Staff receiving the highest visitor count.</p>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            {mostVisitedHosts.length > 0 ? (
              <div className="space-y-4">
                {mostVisitedHosts.map((host, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center font-bold text-xs shrink-0 select-none">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{host.name}</p>
                      {/* Visual progress loading bars */}
                      <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1.5 overflow-hidden">
                        <div 
                          className="bg-brand-500 h-1.5 rounded-full" 
                          style={{ width: `${Math.min(100, (host.visits / mostVisitedHosts[0].visits) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-extrabold text-slate-800">{host.visits}</span>
                      <span className="text-[9px] text-slate-400 block font-medium">visits</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center border border-dashed border-slate-200 rounded-xl">
                <p className="text-slate-400 text-xs font-medium">No host logs recorded.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
