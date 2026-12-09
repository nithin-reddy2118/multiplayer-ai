import React, { useState } from 'react';
import {
  Home,
  MessageSquare,
  PlusCircle,
  Coins,
  Cpu,
  Scale,
  Bot,
  FolderOpen,
  CheckSquare,
  Network,
  ShieldAlert,
  Settings,
  ShieldCheck,
  ChevronDown,
  LogOut,
  Moon,
  Sun,
  Users,
  EyeOff,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import type { User, ChatRoom } from '../../types/index.ts';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  currentUser: User | null;
  rooms: ChatRoom[];
  activeRoomId: string;
  onSelectRoom: (roomId: string) => void;
  onOpenCreateRoom: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onSwitchUserModal: () => void;
  whisperMode: boolean;
  onToggleWhisper: () => void;
  humanApproval: boolean;
  onToggleHumanApproval: () => void;
  coinBalance: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  currentUser,
  rooms,
  activeRoomId,
  onSelectRoom,
  onOpenCreateRoom,
  isDark,
  onToggleTheme,
  onSwitchUserModal,
  whisperMode,
  onToggleWhisper,
  humanApproval,
  onToggleHumanApproval,
  coinBalance,
  isOpenMobile,
  onCloseMobile,
}) => {
  const [roomsOpen, setRoomsOpen] = useState(true);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) || rooms[0];

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'chat', label: 'My Rooms', icon: MessageSquare },
    { id: 'models', label: 'Model Directory', icon: Cpu },
    { id: 'compare', label: 'Compare Models', icon: Scale },
    { id: 'agents', label: 'Agent Studio', icon: Bot },
    { id: 'tasks', label: 'Task Manager', icon: CheckSquare },
    { id: 'files', label: 'Knowledge Hub', icon: FolderOpen },
    { id: 'providers', label: 'Provider Hub', icon: Network },
    { id: 'risks', label: 'Risk Management', icon: ShieldAlert, badge: 'Admin' },
    { id: 'usage', label: 'Coin Manager', icon: Coins },
    { id: 'admin', label: 'Admin Panel', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800 bg-slate-950 text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        } dark:border-slate-800 dark:bg-slate-950 light:border-slate-200 light:bg-slate-50 light:text-slate-800`}
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 px-5 light:border-slate-200">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-sm shadow-blue-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-white light:text-slate-900">
                  MULTIPLAYER AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 light:text-slate-500 font-normal">
                All AI. One Universe.
              </p>
            </div>
          </div>

          <button
            onClick={onToggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800/60 hover:text-white light:hover:bg-slate-200 light:text-slate-600 transition-colors"
            title="Toggle Light / Dark Mode"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {/* Scrollable Navigation Area */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Main Navigation Items */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`group flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800/50 hover:text-white light:text-slate-700 light:hover:bg-slate-200/70'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="ml-2 rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Create Room Action */}
          <div>
            <button
              onClick={() => {
                onOpenCreateRoom();
                onCloseMobile();
              }}
              className="flex w-full items-center gap-2 rounded-lg border border-dashed border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 hover:border-blue-500 hover:text-blue-400 transition-colors light:border-slate-300 light:text-slate-700"
            >
              <PlusCircle className="h-4 w-4 text-blue-400" />
              <span>Create Room</span>
            </button>
          </div>

          {/* Recent Rooms Accordion */}
          <div>
            <button
              onClick={() => setRoomsOpen(!roomsOpen)}
              className="flex w-full items-center justify-between px-2 text-xs font-semibold tracking-wider uppercase text-slate-400 hover:text-slate-200 light:text-slate-500 mb-2"
            >
              <span>Recent Rooms</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${roomsOpen ? 'rotate-0' : '-rotate-90'}`} />
            </button>

            {roomsOpen && (
              <div className="space-y-1">
                {rooms.map((room) => {
                  const isSelected = activeRoomId === room.id && currentTab === 'chat';
                  return (
                    <button
                      key={room.id}
                      onClick={() => {
                        onSelectRoom(room.id);
                        onSelectTab('chat');
                        onCloseMobile();
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                        isSelected
                          ? 'bg-slate-800 text-white font-medium border border-blue-500/40'
                          : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 light:hover:bg-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                        <span className="truncate">{room.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono shrink-0">
                        {room.participants.length} users
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Access / Room Controls */}
          <div className="space-y-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3 light:border-slate-200 light:bg-slate-100">
            <div className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 light:text-slate-500">
              Quick Access
            </div>

            {/* Coin Balance */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-amber-400 font-medium">
                <Coins className="h-4 w-4" />
                <span>Coin Balance</span>
              </div>
              <span className="font-mono font-bold text-amber-300 tabular-nums">
                {coinBalance} coins
              </span>
            </div>

            {/* Room Budget Progress */}
            {activeRoom && (
              <div className="space-y-1.5 pt-1 border-t border-slate-800 light:border-slate-200">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="truncate">Room Budget ({activeRoom.name})</span>
                  <span className="font-mono tabular-nums text-slate-300 light:text-slate-700">
                    {activeRoom.budget.used} / {activeRoom.budget.total} coins
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800 light:bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((activeRoom.budget.used / activeRoom.budget.total) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Whisper Mode Toggle */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-800 light:border-slate-200">
              <div className="flex items-center gap-2 text-xs text-slate-300 light:text-slate-700">
                <EyeOff className="h-3.5 w-3.5 text-blue-400" />
                <span>Whisper Mode</span>
              </div>
              <button
                type="button"
                onClick={onToggleWhisper}
                className={`relative inline-flex h-4 w-8 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out ${
                  whisperMode ? 'bg-blue-600' : 'bg-slate-700 light:bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out mt-0.5 ml-0.5 ${
                    whisperMode ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Human Approval Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-300 light:text-slate-700">
                <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Human Approval</span>
              </div>
              <button
                type="button"
                onClick={onToggleHumanApproval}
                className={`relative inline-flex h-4 w-8 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out ${
                  humanApproval ? 'bg-emerald-600' : 'bg-slate-700 light:bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out mt-0.5 ml-0.5 ${
                    humanApproval ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* User Footer Profile */}
        <div className="shrink-0 border-t border-slate-800 p-3 light:border-slate-200">
          <div className="flex items-center justify-between">
            <button
              onClick={onSwitchUserModal}
              className="flex items-center gap-3 text-left hover:opacity-85 transition-opacity"
            >
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white shadow-xs">
                {currentUser?.initials || 'AD'}
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-slate-950 bg-emerald-500 light:border-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white light:text-slate-900 truncate w-32">
                  {currentUser?.name || 'Alex Rivera'}
                </p>
                <p className="text-[11px] text-slate-400 capitalize">
                  {currentUser?.role || 'admin'} · Online
                </p>
              </div>
            </button>

            <button
              onClick={onSwitchUserModal}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white light:hover:bg-slate-200 transition-colors"
              title="Switch user account"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
