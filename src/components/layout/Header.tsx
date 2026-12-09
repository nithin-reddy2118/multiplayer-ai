import React from 'react';
import {
  Menu,
  Search,
  Bell,
  Download,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { User, ChatRoom } from '../../types/index.ts';

interface HeaderProps {
  currentTab: string;
  activeRoom?: ChatRoom;
  currentUser: User | null;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onOpenInvite: () => void;
  onToggleMobileMenu: () => void;
  unreadCount?: number;
  onExportZip: () => void;
  onToggleStudioMode?: () => void;
  isStudioMode?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  activeRoom,
  currentUser,
  onOpenSearch,
  onOpenNotifications,
  onOpenInvite,
  onToggleMobileMenu,
  unreadCount = 3,
  onExportZip,
  onToggleStudioMode,
  isStudioMode,
}) => {
  const getTabTitle = () => {
    switch (currentTab) {
      case 'dashboard':
        return { title: 'Executive Overview', subtitle: 'Platform-wide AI collaboration telemetry' };
      case 'chat':
        return {
          title: activeRoom ? activeRoom.name : 'Project Alpha',
          subtitle: activeRoom ? activeRoom.subtitle : 'Shared AI workspace for team collaboration',
          isLive: activeRoom ? activeRoom.isLive : true,
        };
      case 'models':
        return { title: 'AI Model Directory', subtitle: 'Discover and connect 50+ frontier & open-source models' };
      case 'compare':
        return { title: 'Model Comparison Lab', subtitle: 'Side-by-side prompt benchmarking across providers' };
      case 'agents':
        return { title: 'Autonomous Agent Studio', subtitle: 'Build, parameterize, and deploy intelligent agents' };
      case 'tasks':
        return { title: 'Task & Workflow Manager', subtitle: 'Collaborative task execution with agent delegates' };
      case 'files':
        return { title: 'File & Knowledge Hub', subtitle: 'Workspace document indexing for multi-agent retrieval' };
      case 'providers':
        return { title: 'Provider Integrations', subtitle: 'Secure API key credentials & local Ollama endpoints' };
      case 'risks':
        return { title: 'Risk & Human-in-the-Loop', subtitle: 'Pending action authorization queue & audit logs' };
      case 'usage':
        return { title: 'Usage, Coins & Billing', subtitle: 'Real-time token analytics and credit governance' };
      case 'admin':
        return { title: 'System Administration', subtitle: 'User roles, catalogue policy, and security parameters' };
      case 'settings':
        return { title: 'Workspace Settings', subtitle: 'Preferences, security, notifications & keys' };
      default:
        return { title: 'Multiplayer AI', subtitle: 'All AI. One Universe.' };
    }
  };

  const headerInfo = getTabTitle();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 backdrop-blur-md lg:px-6 light:border-slate-200 light:bg-white/90">
      {/* Left: Mobile hamburger & Room Info */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileMenu}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden light:hover:bg-slate-100"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-blue-400 light:bg-slate-100 light:border-slate-200">
            <Sparkles className="h-4 w-4" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-white sm:text-base light:text-slate-900 truncate max-w-[200px] sm:max-w-none">
                {headerInfo.title}
              </h1>
              {headerInfo.isLive && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              )}
            </div>
            <p className="hidden text-xs text-slate-400 md:block light:text-slate-500">
              {headerInfo.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Center: Search Bar Trigger */}
      <div className="hidden md:flex flex-1 max-w-md mx-6">
        <button
          onClick={onOpenSearch}
          className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-1.5 text-xs text-slate-400 hover:border-slate-700 hover:text-slate-200 transition-colors light:border-slate-200 light:bg-slate-100 light:text-slate-600"
        >
          <div className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span>Search models, agents, files, tasks...</span>
          </div>
          <kbd className="hidden lg:inline-flex items-center rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 light:border-slate-300 light:bg-slate-200">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile Search Button */}
        <button
          onClick={onOpenSearch}
          className="flex md:hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white light:hover:bg-slate-100"
          title="Search"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* 3-Panel Studio vs Full App Switcher */}
        {onToggleStudioMode && (
          <button
            onClick={onToggleStudioMode}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-all ${
              isStudioMode
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500 shadow-sm shadow-blue-500/20'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-blue-500 hover:text-white light:border-slate-300 light:bg-slate-100 light:text-slate-700'
            }`}
            title="Toggle Google AI Studio-Style 3-Column Development Workspace"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">{isStudioMode ? '📐 3-Panel Studio' : '📐 Open 3-Panel Studio'}</span>
          </button>
        )}

        {/* Export Project ZIP */}
        <button
          onClick={onExportZip}
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500 hover:text-blue-400 transition-colors light:border-slate-300 light:bg-slate-100 light:text-slate-800"
          title="Download complete project ZIP"
        >
          <Download className="h-3.5 w-3.5 text-blue-400" />
          <span className="hidden sm:inline">Export ZIP</span>
        </button>

        {/* Invite Member */}
        <button
          onClick={onOpenInvite}
          className="hidden sm:flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors shadow-xs"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span>Invite</span>
        </button>

        {/* Notification Bell */}
        <button
          onClick={onOpenNotifications}
          className="relative rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors light:hover:bg-slate-100 light:text-slate-600"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        {/* User Avatar */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-700 text-xs font-bold text-white shadow-xs">
          {currentUser?.initials || 'AD'}
        </div>
      </div>
    </header>
  );
};
