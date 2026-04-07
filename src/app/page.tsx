'use client';

import { useState, useEffect } from 'react';

interface StatusData {
  status: string;
  lastUpdate: string;
  stats: {
    submits: number;
    errors: number;
    rewarded: number;
    totalLines: number;
  };
  recent: {
    round: string;
    question: string;
  };
  log: string[];
}

interface BalanceData {
  main: string;
  mining: string;
  total: string;
  lastUpdate: string;
}

export default function Dashboard() {
  const [data, setData] = useState<StatusData | null>(null);
  const [balance, setBalance] = useState<BalanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [statusRes, balanceRes] = await Promise.all([
        fetch('/api/status'),
        fetch('/api/balance')
      ]);
      
      if (!statusRes.ok) throw new Error('Failed to fetch status');
      const statusJson = await statusRes.json();
      setData(statusJson);
      
      if (balanceRes.ok) {
        const balanceJson = await balanceRes.json();
        setBalance(balanceJson);
      }
      
      setError('');
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Auto refresh 30s
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="text-2xl font-bold animate-pulse">Loading NARA Dashboard...</div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="text-red-500">Error: {error}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
              ⛏️ NARA Miner Dashboard
            </h1>
            <p className="text-gray-400 mt-1">
              Last updated: {new Date(data?.lastUpdate || '').toLocaleTimeString()}
            </p>
          </div>
          <div className={`px-4 py-2 rounded-full font-bold ${
            data?.status === 'running' 
              ? 'bg-green-500/20 text-green-400 border border-green-500' 
              : 'bg-red-500/20 text-red-400 border border-red-500'
          }`}>
            {data?.status === 'running' ? '🟢 RUNNING' : '🔴 STOPPED'}
          </div>
        </div>

        {/* Balance Cards */}
        {balance && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <BalanceCard 
              title="Main Wallet" 
              value={balance.main} 
              icon="💼"
            />
            <BalanceCard 
              title="Mining Wallets" 
              value={balance.mining} 
              icon="⛏️"
            />
            <BalanceCard 
              title="Grand Total" 
              value={balance.total} 
              highlight
              icon="🏦"
            />
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard 
            title="Submits" 
            value={data?.stats.submits || 0} 
            color="blue" 
            icon="✓"
          />
          <StatCard 
            title="Errors" 
            value={data?.stats.errors || 0} 
            color="red" 
            icon="✗"
          />
          <StatCard 
            title="Rewarded" 
            value={data?.stats.rewarded || 0} 
            color="yellow" 
            icon="★"
          />
          <StatCard 
            title="Log Lines" 
            value={data?.stats.totalLines || 0} 
            color="purple" 
            icon="📝"
          />
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Round Info */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-bold mb-4 text-green-400">🎯 Recent Round</h2>
            <div className="space-y-2 text-sm">
              <p className="text-gray-300">{data?.recent.round}</p>
              <p className="text-gray-400">{data?.recent.question}</p>
            </div>
          </div>

          {/* Log Output */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-bold mb-4 text-blue-400">📜 Recent Log</h2>
            <div className="bg-black rounded p-4 font-mono text-xs overflow-x-auto max-h-64 overflow-y-auto">
              {data?.log.map((line, i) => (
                <div 
                  key={i} 
                  className={`mb-1 ${
                    line.includes('✓') ? 'text-green-400' : 
                    line.includes('✗') ? 'text-red-400' : 
                    line.includes('ROUND') ? 'text-yellow-400' : 
                    'text-gray-400'
                  }`}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Refresh Button */}
        <div className="mt-8 text-center">
          <button 
            onClick={fetchData}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold transition-colors"
          >
            🔄 Refresh Now
          </button>
          <p className="text-gray-500 text-sm mt-2">Auto-refresh every 30 seconds</p>
        </div>
      </div>
    </div>
  );
}

function BalanceCard({ title, value, highlight, icon }: { 
  title: string; 
  value: string;
  highlight?: boolean;
  icon: string;
}) {
  return (
    <div className={`rounded-lg p-6 border ${
      highlight 
        ? 'bg-gradient-to-r from-green-500/20 to-blue-500/20 border-green-400' 
        : 'bg-gray-800 border-gray-700'
    }`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">{title}</p>
          <p className={`text-2xl font-bold mt-1 ${highlight ? 'text-green-400' : 'text-white'}`}>
            {value} <span className="text-sm">NARA</span>
          </p>
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </div>
  );
}

function StatCard({ title, value, color, icon }: { 
  title: string; 
  value: number; 
  color: string;
  icon: string;
}) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-500/20 border-blue-500 text-blue-400',
    red: 'bg-red-500/20 border-red-500 text-red-400',
    yellow: 'bg-yellow-500/20 border-yellow-500 text-yellow-400',
    purple: 'bg-purple-500/20 border-purple-500 text-purple-400',
  };

  return (
    <div className={`rounded-lg p-6 border ${colors[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-80">{title}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
        </div>
        <div className="text-2xl">{icon}</div>
      </div>
    </div>
  );
}
