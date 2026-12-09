import React from 'react';
import {
  Sparkles,
  Cpu,
  Bot,
  MessageSquare,
  Coins,
  ArrowRight,
  TrendingUp,
  Zap,
  ShieldAlert,
  Play,
  Layers,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import type { ModelInfo, Agent, ChatRoom, User } from '../../types/index.ts';

interface MainDashboardProps {
  currentUser: User | null;
  models: ModelInfo[];
  agents: Agent[];
  rooms: ChatRoom[];
  coinBalance: number;
  onNavigate: (tab: string) => void;
  onSelectRoom: (roomId: string) => void;
  onOpenCreateRoom: () => void;
  onOpenAddModel?: () => void;
}

export const MainDashboard: React.FC<MainDashboardProps> = ({
  currentUser,
  models,
  agents,
  rooms,
  coinBalance,
  onNavigate,
  onSelectRoom,
  onOpenCreateRoom,
  onOpenAddModel,
}) => {
  const connectedModelsCount = models.filter((m) => m.connected).length;
  const favoriteModels = models.filter((m) => m.isFavorite);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-8 bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-r from-blue-950/40 via-slate-900/60 to-indigo-950/30 p-6 sm:p-8 light:border-slate-200 light:bg-gradient-to-r light:from-blue-50 light:to-white">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Multiplayer AI Universal Collaboration</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white light:text-slate-900">
            Welcome back, {currentUser?.name || 'Alex'}
          </h2>
          <p className="text-sm text-slate-300 light:text-slate-600 leading-relaxed max-w-2xl">
            Orchestrate frontier models like Gemini 3.8, Claude 3.5 Sonnet, GPT-4o, and DeepSeek-R1 simultaneously. Broadcast unified prompts, compare reasoning performance, and coordinate autonomous agents in one shared workspace.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('chat')}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors shadow-md shadow-blue-600/20"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Open Project Alpha Room</span>
            </button>
            {onOpenAddModel && (
              <button
                onClick={onOpenAddModel}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-md shadow-emerald-600/20"
              >
                <Cpu className="h-4 w-4" />
                <span>+ Add AI Model</span>
              </button>
            )}
            <button
              onClick={() => onNavigate('compare')}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-bold text-slate-200 hover:border-slate-600 hover:text-white light:border-slate-300 light:bg-white light:text-slate-800 transition-colors"
            >
              <Zap className="h-4 w-4 text-amber-400" />
              <span>Launch Comparison Lab</span>
            </button>
            <button
              onClick={onOpenCreateRoom}
              className="flex items-center gap-2 rounded-xl border border-dashed border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-white hover:border-blue-500 transition-colors light:border-slate-300 light:text-slate-600"
            >
              <span>+ New Chamber</span>
            </button>
          </div>
        </div>

        {/* Subtle background glow */}
        <div className="pointer-events-none absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl" />
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-1 light:border-slate-200 light:bg-white">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Connected Models</span>
            <Cpu className="h-4 w-4 text-blue-400" />
          </div>
          <div className="text-2xl font-extrabold text-white light:text-slate-900 font-mono tabular-nums">
            {connectedModelsCount} / {models.length}
          </div>
          <div className="text-[11px] text-emerald-400 flex items-center gap-1">
            <span>Multi-provider active</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-1 light:border-slate-200 light:bg-white">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Active Agents</span>
            <Bot className="h-4 w-4 text-purple-400" />
          </div>
          <div className="text-2xl font-extrabold text-white light:text-slate-900 font-mono tabular-nums">
            {agents.length}
          </div>
          <div className="text-[11px] text-slate-400">
            <span>Ready for task delegation</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-1 light:border-slate-200 light:bg-white">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Credit / Coin Balance</span>
            <Coins className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400 font-mono tabular-nums">
            {coinBalance} coins
          </div>
          <div className="text-[11px] text-slate-400">
            <span>60% room budget utilized</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-1 light:border-slate-200 light:bg-white">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Avg Response Latency</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-white light:text-slate-900 font-mono tabular-nums">
            480 ms
          </div>
          <div className="text-[11px] text-emerald-400">
            <span>128 t/s stream velocity</span>
          </div>
        </div>
      </div>

      {/* Active Collaboration Rooms */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white light:text-slate-900">Active Collaboration Chambers</h3>
            <p className="text-xs text-slate-400">Live multi-user rooms with integrated model suites</p>
          </div>
          <button
            onClick={() => onNavigate('chat')}
            className="flex items-center gap-1 text-xs text-blue-400 hover:underline font-medium"
          >
            <span>View All Rooms</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {rooms.map((room) => (
            <div
              key={room.id}
              onClick={() => {
                onSelectRoom(room.id);
                onNavigate('chat');
              }}
              className="group cursor-pointer rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3 hover:border-blue-500/50 hover:bg-slate-900 transition-all light:border-slate-200 light:bg-white light:hover:border-blue-400"
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  {room.isLive ? 'Active' : 'Archived'}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">{room.lastActivity}</span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors light:text-slate-900">
                  {room.name}
                </h4>
                <p className="text-xs text-slate-400 line-clamp-1">{room.subtitle}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 light:border-slate-200 text-xs text-slate-400">
                <div className="flex -space-x-1.5 overflow-hidden">
                  {room.participants.slice(0, 4).map((p) => (
                    <div
                      key={p.userId}
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-slate-950 ${p.avatarBg}`}
                    >
                      {p.initials}
                    </div>
                  ))}
                </div>
                <span className="font-mono text-[11px]">{room.budget.used} / {room.budget.total} coins</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Models & Autonomous Agents 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Favorite Models */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-4 light:border-slate-200 light:bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-blue-400" />
              <h3 className="text-sm font-bold text-white light:text-slate-900">Connected Frontier Models</h3>
            </div>
            <button
              onClick={() => onNavigate('models')}
              className="text-xs text-blue-400 hover:underline"
            >
              Marketplace
            </button>
          </div>

          <div className="space-y-2.5">
            {favoriteModels.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3 light:border-slate-200 light:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white ${m.avatarBg}`}>
                    {m.provider[0]}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white light:text-slate-900">{m.name}</p>
                    <p className="text-[11px] text-slate-400">{m.provider} · {m.category}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    Connected
                  </span>
                  <button
                    onClick={() => onNavigate('compare')}
                    className="rounded p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    title="Compare"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Autonomous Agents */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-4 light:border-slate-200 light:bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white light:text-slate-900">Featured Autonomous Agents</h3>
            </div>
            <button
              onClick={() => onNavigate('agents')}
              className="text-xs text-blue-400 hover:underline"
            >
              Agent Studio
            </button>
          </div>

          <div className="space-y-2.5">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3 light:border-slate-200 light:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white light:text-slate-900">{agent.name}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-1">{agent.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-amber-400">★ {agent.rating}</span>
                  <button
                    onClick={() => {
                      onNavigate('chat');
                    }}
                    className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500"
                  >
                    Assign
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
