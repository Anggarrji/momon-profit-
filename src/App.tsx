import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Play, 
  Square, 
  Settings, 
  LogOut, 
  ShieldAlert, 
  Cpu, 
  BarChart2, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Smartphone
} from 'lucide-react';

// --- Types ---
type Platform = 'MT4 Demo' | 'MT4 Real' | 'MT5 Real';

interface AccountInfo {
  login: string;
  server: string;
  platform: Platform;
  balance: number;
  equity: number;
  margin: number;
  freeMargin: number;
}

interface Position {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  lots: number;
  openPrice: number;
  currentPrice: number;
  profit: number;
  time: string;
}

interface HistoryItem {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  lots: number;
  profit: number;
  time: string;
}

// --- Mock Data Generators ---
const generatePositions = (): Position[] => [
  { id: '1001', symbol: 'EURUSD', type: 'BUY', lots: 0.1, openPrice: 1.0850, currentPrice: 1.0865, profit: 15.00, time: '10:30:00' },
  { id: '1002', symbol: 'GBPUSD', type: 'SELL', lots: 0.2, openPrice: 1.2650, currentPrice: 1.2630, profit: 40.00, time: '11:15:00' },
  { id: '1003', symbol: 'XAUUSD', type: 'BUY', lots: 0.05, openPrice: 2020.50, currentPrice: 2018.00, profit: -12.50, time: '12:00:00' },
];

const generateHistory = (): HistoryItem[] => [
  { id: '998', symbol: 'USDJPY', type: 'BUY', lots: 0.1, profit: 25.50, time: '09:15:00' },
  { id: '999', symbol: 'EURGBP', type: 'SELL', lots: 0.15, profit: -10.20, time: '08:45:00' },
  { id: '1000', symbol: 'XAUUSD', type: 'BUY', lots: 0.05, profit: 55.00, time: '08:00:00' },
];

export default function App() {
  // --- State ---
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isBotRunning, setIsBotRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'positions' | 'history' | 'settings'>('dashboard');
  
  // Login Form State
  const [platform, setPlatform] = useState<Platform>('MT4 Demo');
  const [loginNum, setLoginNum] = useState('');
  const [server, setServer] = useState('');
  const [password, setPassword] = useState('');

  // Account Data State
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Settings State
  const [riskLevel, setRiskLevel] = useState(2); // 1: Low, 2: Medium, 3: High
  const [maxDrawdown, setMaxDrawdown] = useState(15); // %
  const [lotSize, setLotSize] = useState(0.01);

  // --- Handlers ---
  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginNum || !server || !password) return;
    
    setIsConnecting(true);
    // Simulate API connection delay
    setTimeout(() => {
      setAccount({
        login: loginNum,
        server: server,
        platform: platform,
        balance: 10500.00,
        equity: 10542.50,
        margin: 250.00,
        freeMargin: 10292.50,
      });
      setPositions(generatePositions());
      setHistory(generateHistory());
      setIsConnected(true);
      setIsConnecting(false);
    }, 1500);
  };

  const handleDisconnect = () => {
    setIsBotRunning(false);
    setIsConnected(false);
    setAccount(null);
    setPositions([]);
    setHistory([]);
    setLoginNum('');
    setPassword('');
    setServer('');
  };

  const toggleBot = () => {
    setIsBotRunning(!isBotRunning);
  };

  // Simulate real-time price updates when bot is running
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isConnected && isBotRunning) {
      interval = setInterval(() => {
        setPositions(prev => prev.map(p => {
          const change = (Math.random() - 0.5) * 5; // Random price fluctuation
          const newProfit = p.profit + change;
          return { ...p, profit: newProfit };
        }));
        
        setAccount(prev => {
          if (!prev) return prev;
          const totalProfit = positions.reduce((sum, p) => sum + p.profit, 0);
          return {
            ...prev,
            equity: prev.balance + totalProfit
          };
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isConnected, isBotRunning, positions]);

  // --- Render Helpers ---
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const renderProfit = (val: number) => {
    const isPositive = val >= 0;
    return (
      <span className={`font-mono font-medium ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
        {isPositive ? '+' : ''}{formatCurrency(val)}
      </span>
    );
  };

  // --- Screens ---
  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-8 text-center border-b border-slate-800 bg-slate-900/50">
            <div className="w-16 h-16 bg-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Momon Profit</h1>
            <p className="text-slate-400 text-sm mt-2">Automated AI Trading Bot</p>
          </div>
          
          <form onSubmit={handleConnect} className="p-8 space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Platform</label>
              <div className="grid grid-cols-3 gap-2">
                {(['MT4 Demo', 'MT4 Real', 'MT5 Real'] as Platform[]).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`py-2 px-1 text-xs font-medium rounded-lg border transition-colors ${
                      platform === p 
                        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Login Number</label>
              <input 
                type="text" 
                required
                value={loginNum}
                onChange={(e) => setLoginNum(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono"
                placeholder="e.g. 12345678"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Server</label>
              <input 
                type="text" 
                required
                value={server}
                onChange={(e) => setServer(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="e.g. Broker-Live01"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              disabled={isConnecting}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3.5 rounded-xl transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed mt-4"
            >
              {isConnecting ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connecting...
                </span>
              ) : (
                'Connect Account'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- Main Dashboard ---
  const totalProfit = positions.reduce((sum, p) => sum + p.profit, 0);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col max-w-md mx-auto border-x border-slate-900 shadow-2xl relative">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-4 sticky top-0 z-10">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500/20 text-indigo-400 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-white leading-tight">Momon Profit</h1>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                {account?.platform} • {account?.login}
              </div>
            </div>
          </div>
          <button 
            onClick={handleDisconnect}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-24">
        
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="p-4 space-y-4">
            
            {/* Account Overview Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Balance</div>
                <div className="text-xl font-bold font-mono text-white">{formatCurrency(account?.balance || 0)}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Equity</div>
                <div className="text-xl font-bold font-mono text-white">{formatCurrency(account?.equity || 0)}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Margin</div>
                <div className="text-lg font-mono text-slate-200">{formatCurrency(account?.margin || 0)}</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <div className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Free Margin</div>
                <div className="text-lg font-mono text-slate-200">{formatCurrency(account?.freeMargin || 0)}</div>
              </div>
            </div>

            {/* Floating P/L */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Floating P/L</div>
                <div className="text-2xl font-bold">
                  {renderProfit(totalProfit)}
                </div>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${totalProfit >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                {totalProfit >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
              </div>
            </div>

            {/* Bot Control Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-indigo-400" />
                  <h2 className="font-semibold text-white">Bot Control</h2>
                </div>
                <div className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${isBotRunning ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isBotRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
                  {isBotRunning ? 'RUNNING' : 'STOPPED'}
                </div>
              </div>
              
              <button 
                onClick={toggleBot}
                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                  isBotRunning 
                    ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 border border-rose-500/30' 
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                }`}
              >
                {isBotRunning ? (
                  <>
                    <Square className="w-5 h-5 fill-current" /> Stop Trading
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" /> Start Trading
                  </>
                )}
              </button>
            </div>

            {/* AI Market Analysis */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Smartphone className="w-5 h-5 text-indigo-400" />
                <h2 className="font-semibold text-white">AI Market Analysis</h2>
              </div>
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
                <p className="text-sm text-slate-300 leading-relaxed">
                  <span className="text-indigo-400 font-medium">System Update:</span> Strong bullish momentum detected on EURUSD. Volatility is moderate. Bot is currently looking for optimal entry points based on RSI and MACD divergence. Risk management is active.
                </p>
                <div className="mt-3 flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Trend: Bullish
                  </div>
                  <div className="flex items-center gap-1 text-amber-400">
                    <AlertCircle className="w-3.5 h-3.5" /> Volatility: Med
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Positions Tab */}
        {activeTab === 'positions' && (
          <div className="p-4 space-y-3">
            <h2 className="font-semibold text-white mb-2 px-1">Open Positions ({positions.length})</h2>
            {positions.length === 0 ? (
              <div className="text-center py-10 text-slate-500">No open positions</div>
            ) : (
              positions.map(pos => (
                <div key={pos.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${pos.type === 'BUY' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                        {pos.type}
                      </span>
                      <span className="font-bold text-white">{pos.symbol}</span>
                      <span className="text-xs text-slate-400">{pos.lots} lot</span>
                    </div>
                    <div className="text-right">
                      {renderProfit(pos.profit)}
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400 font-mono mt-3 pt-3 border-t border-slate-800">
                    <div>Open: {pos.openPrice.toFixed(4)}</div>
                    <div>→</div>
                    <div>Now: {pos.currentPrice.toFixed(4)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="p-4 space-y-3">
            <h2 className="font-semibold text-white mb-2 px-1">Today's History</h2>
            {history.length === 0 ? (
              <div className="text-center py-10 text-slate-500">No trading history today</div>
            ) : (
              history.map(item => (
                <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.type === 'BUY' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                        {item.type}
                      </span>
                      <span className="font-bold text-white">{item.symbol}</span>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.time} • {item.lots} lot
                    </div>
                  </div>
                  <div className="text-right">
                    {renderProfit(item.profit)}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="p-4 space-y-4">
            <h2 className="font-semibold text-white mb-2 px-1">Bot Configuration</h2>
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6">
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-indigo-400" /> Risk Level
                  </label>
                  <span className="text-xs font-medium text-indigo-400">
                    {riskLevel === 1 ? 'Low' : riskLevel === 2 ? 'Medium' : 'High'}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="1" max="3" step="1"
                  value={riskLevel}
                  onChange={(e) => setRiskLevel(parseInt(e.target.value))}
                  className="w-full accent-indigo-500"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1 uppercase">
                  <span>Conservative</span>
                  <span>Aggressive</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-slate-300">Max Drawdown</label>
                  <span className="text-sm font-mono text-white">{maxDrawdown}%</span>
                </div>
                <input 
                  type="range" 
                  min="5" max="50" step="5"
                  value={maxDrawdown}
                  onChange={(e) => setMaxDrawdown(parseInt(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-slate-300">Base Lot Size</label>
                  <span className="text-sm font-mono text-white">{lotSize.toFixed(2)}</span>
                </div>
                <input 
                  type="range" 
                  min="0.01" max="1.00" step="0.01"
                  value={lotSize}
                  onChange={(e) => setLotSize(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-xl transition-colors mt-4">
                Save Configuration
              </button>
            </div>
          </div>
        )}

      </main>

      {/* Bottom Navigation */}
      <nav className="bg-slate-900 border-t border-slate-800 fixed bottom-0 w-full max-w-md pb-safe z-20">
        <div className="flex justify-around items-center p-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center p-2 rounded-xl min-w-[64px] transition-colors ${activeTab === 'dashboard' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <BarChart2 className="w-6 h-6 mb-1" />
            <span className="text-[10px] font-medium">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('positions')}
            className={`flex flex-col items-center p-2 rounded-xl min-w-[64px] transition-colors ${activeTab === 'positions' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Activity className="w-6 h-6 mb-1" />
            <span className="text-[10px] font-medium">Positions</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center p-2 rounded-xl min-w-[64px] transition-colors ${activeTab === 'history' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Clock className="w-6 h-6 mb-1" />
            <span className="text-[10px] font-medium">History</span>
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center p-2 rounded-xl min-w-[64px] transition-colors ${activeTab === 'settings' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Settings className="w-6 h-6 mb-1" />
            <span className="text-[10px] font-medium">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
