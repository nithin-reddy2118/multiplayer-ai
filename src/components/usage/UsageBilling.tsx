import React, { useState } from 'react';
import {
  Coins,
  TrendingUp,
  CreditCard,
  Zap,
  BarChart2,
  DollarSign,
  Plus,
  Check,
} from 'lucide-react';

interface UsageBillingProps {
  coinBalance: number;
  onAddCoins?: (amount: number) => void;
}

export const UsageBilling: React.FC<UsageBillingProps> = ({
  coinBalance,
}) => {
  const [balance, setBalance] = useState(coinBalance);
  const [topUpSuccess, setTopUpSuccess] = useState(false);

  const handleTopUp = (amount: number) => {
    setBalance((prev) => prev + amount);
    setTopUpSuccess(true);
    setTimeout(() => setTopUpSuccess(false), 2500);
  };

  const monthlyData = [
    { month: 'Jun', tokens: '180k', cost: '$2.10', bar: 20 },
    { month: 'Jul', tokens: '260k', cost: '$3.40', bar: 35 },
    { month: 'Aug', tokens: '410k', cost: '$4.80', bar: 50 },
    { month: 'Sep', tokens: '590k', cost: '$6.90', bar: 65 },
    { month: 'Oct', tokens: '880k', cost: '$9.70', bar: 80 },
    { month: 'Nov', tokens: '1.42M', cost: '$14.82', bar: 100 },
  ];

  const providerBreakdown = [
    { provider: 'Google Gemini', percent: 42, color: 'bg-blue-500' },
    { provider: 'Anthropic', percent: 28, color: 'bg-amber-500' },
    { provider: 'OpenAI', percent: 18, color: 'bg-emerald-500' },
    { provider: 'DeepSeek', percent: 9, color: 'bg-indigo-500' },
    { provider: 'Others', percent: 3, color: 'bg-slate-500' },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-amber-400" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white light:text-slate-900">
              Usage Analytics & Coin Management
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time multi-model token metering, provider cost attribution, and workspace credit budgeting
          </p>
        </div>

        {topUpSuccess && (
          <div className="flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs text-emerald-400">
            <Check className="h-4 w-4" />
            <span>Coins recharged successfully!</span>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-2 light:border-slate-200 light:bg-white shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Available Coin Wallet</span>
            <Coins className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400 font-mono tabular-nums">
            {balance} coins
          </div>
          <p className="text-xs text-slate-500">Estimated ~210 multi-model queries remaining</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-2 light:border-slate-200 light:bg-white shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Month-to-Date Cost</span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white light:text-slate-900 font-mono tabular-nums">
            $14.82 USD
          </div>
          <p className="text-xs text-emerald-400">Within monthly target ($50.00 ceiling)</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-2 light:border-slate-200 light:bg-white shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Ingested Tokens</span>
            <Zap className="h-4 w-4 text-blue-400" />
          </div>
          <div className="text-3xl font-extrabold text-white light:text-slate-900 font-mono tabular-nums">
            1,420,890
          </div>
          <p className="text-xs text-slate-500">Across 2,841 multi-agent queries</p>
        </div>
      </div>

      {/* Monthly Chart & Provider Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Token consumption chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 light:border-slate-200 light:bg-white shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white light:text-slate-900">Monthly Token Velocity</h3>
            <span className="text-xs text-slate-400 font-mono">Last 6 Months</span>
          </div>

          <div className="flex items-end justify-between h-44 pt-6 gap-2 border-b border-slate-800 light:border-slate-200">
            {monthlyData.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-[10px] font-mono text-slate-400">{d.tokens}</span>
                <div className="w-full max-w-[36px] bg-slate-800 rounded-t-md overflow-hidden light:bg-slate-200 h-28 flex items-end">
                  <div
                    className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t-md transition-all duration-500"
                    style={{ height: `${d.bar}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-300 light:text-slate-700">{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Provider Split */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 light:border-slate-200 light:bg-white shadow-sm">
          <h3 className="text-sm font-bold text-white light:text-slate-900">Traffic by AI Provider</h3>

          {/* Bar split */}
          <div className="h-3 w-full overflow-hidden rounded-full flex gap-1">
            {providerBreakdown.map((p) => (
              <div
                key={p.provider}
                className={`${p.color} h-full transition-all`}
                style={{ width: `${p.percent}%` }}
                title={`${p.provider}: ${p.percent}%`}
              />
            ))}
          </div>

          <div className="space-y-3 pt-2">
            {providerBreakdown.map((p) => (
              <div key={p.provider} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${p.color}`} />
                  <span className="font-medium text-slate-200 light:text-slate-800">{p.provider}</span>
                </div>
                <span className="font-mono text-slate-400">{p.percent}% of total traffic</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Credit Recharge Packs */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 light:border-slate-200 light:bg-white shadow-sm">
        <div>
          <h3 className="text-sm font-bold text-white light:text-slate-900">Simulate Coin Top-Up</h3>
          <p className="text-xs text-slate-400">Recharge workspace balance for testing high-throughput multi-model fanouts</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 light:border-slate-200 light:bg-slate-50">
            <span className="text-xs font-bold text-slate-300 light:text-slate-700">Starter Pack</span>
            <div className="text-xl font-extrabold text-amber-400 font-mono">+100 Coins</div>
            <button
              onClick={() => handleTopUp(100)}
              className="w-full rounded-lg bg-blue-600 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
            >
              Add 100 Coins
            </button>
          </div>

          <div className="rounded-xl border border-blue-500/40 bg-blue-950/20 p-4 space-y-3 light:bg-blue-50">
            <span className="text-xs font-bold text-blue-400">Pro Team Pack</span>
            <div className="text-xl font-extrabold text-amber-400 font-mono">+500 Coins</div>
            <button
              onClick={() => handleTopUp(500)}
              className="w-full rounded-lg bg-blue-600 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
            >
              Add 500 Coins
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 light:border-slate-200 light:bg-slate-50">
            <span className="text-xs font-bold text-slate-300 light:text-slate-700">Enterprise Bundle</span>
            <div className="text-xl font-extrabold text-amber-400 font-mono">+2,000 Coins</div>
            <button
              onClick={() => handleTopUp(2000)}
              className="w-full rounded-lg bg-blue-600 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
            >
              Add 2,000 Coins
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
