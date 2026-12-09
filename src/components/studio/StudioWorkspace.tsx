import React, { useState, useEffect } from 'react';
import {
  Columns,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sidebar as SidebarIcon,
  MessageSquare,
  Eye,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Layers,
  ArrowRight,
  Code2,
  Terminal,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Download,
} from 'lucide-react';
import { StudioFileExplorer } from './StudioFileExplorer.tsx';
import { StudioDevChat } from './StudioDevChat.tsx';
import { StudioLivePreview } from './StudioLivePreview.tsx';
import type { DevFileNode } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface StudioWorkspaceProps {
  children: React.ReactNode;
  activeTabName: string;
  onExitStudioMode: () => void;
  isDark?: boolean;
}

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  children,
  activeTabName,
  onExitStudioMode,
  isDark = true,
}) => {
  // Panel state
  const [leftWidth, setLeftWidth] = useState<number>(() => {
    const saved = localStorage.getItem('studio_left_width');
    return saved ? Number(saved) : 22; // percent
  });
  const [centerWidth, setCenterWidth] = useState<number>(() => {
    const saved = localStorage.getItem('studio_center_width');
    return saved ? Number(saved) : 32; // percent
  });

  const [isLeftCollapsed, setIsLeftCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('studio_left_collapsed') === 'true';
  });
  const [isCenterCollapsed, setIsCenterCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('studio_center_collapsed') === 'true';
  });

  // Mobile navigation tab ('files' | 'chat' | 'preview')
  const [mobileTab, setMobileTab] = useState<'files' | 'chat' | 'preview'>('preview');

  // Fullscreen Preview mode
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);

  // Files & project summary
  const [files, setFiles] = useState<DevFileNode[]>([]);
  const [projectSummary, setProjectSummary] = useState<any>(null);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [selectedFilePath, setSelectedFilePath] = useState<string>('src/components/chat/MultiplayerChatRoom.tsx');

  // Build status
  const [buildStatus, setBuildStatus] = useState<any>({
    success: true,
    message: 'TypeScript clean · Port 3000 online',
  });

  const loadFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const [filesRes, buildRes] = await Promise.all([
        api.getDevFiles(),
        api.getDevBuildStatus(),
      ]);
      setFiles(filesRes.files || []);
      setProjectSummary(filesRes.projectSummary || null);
      setBuildStatus(buildRes);
    } catch (err) {
      console.error('Failed to load dev files:', err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const handleResetLayout = () => {
    setLeftWidth(22);
    setCenterWidth(32);
    setIsLeftCollapsed(false);
    setIsCenterCollapsed(false);
    setIsFullscreenPreview(false);
    localStorage.removeItem('studio_left_width');
    localStorage.removeItem('studio_center_width');
    localStorage.removeItem('studio_left_collapsed');
    localStorage.removeItem('studio_center_collapsed');
  };

  const toggleLeftPanel = () => {
    setIsLeftCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('studio_left_collapsed', String(next));
      return next;
    });
  };

  const toggleCenterPanel = () => {
    setIsCenterCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('studio_center_collapsed', String(next));
      return next;
    });
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 font-sans text-slate-100 select-none">
      {/* Top Universal Studio Header */}
      <header className="h-12 border-b border-slate-800 bg-slate-900/90 px-3 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white font-black text-xs shadow-md shadow-blue-600/30">
              M
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xs tracking-tight text-white">MULTIPLAYER AI</span>
                <span className="rounded bg-blue-500/20 px-1.5 py-0.2 text-[9px] font-bold text-blue-400 border border-blue-500/30">
                  STUDIO
                </span>
              </div>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-1 border-l border-slate-800 pl-3">
            <span className="text-[11px] text-slate-400">Layout:</span>
            <span className="text-[11px] font-mono text-blue-400 font-semibold">3-Panel Live Dev</span>
          </div>
        </div>

        {/* Center: Mobile Switcher (visible on mobile/tablet) */}
        <div className="flex md:hidden items-center rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            onClick={() => setMobileTab('files')}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              mobileTab === 'files' ? 'bg-blue-600 text-white' : 'text-slate-400'
            }`}
          >
            Files
          </button>
          <button
            onClick={() => setMobileTab('chat')}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              mobileTab === 'chat' ? 'bg-blue-600 text-white' : 'text-slate-400'
            }`}
          >
            Dev Chat
          </button>
          <button
            onClick={() => setMobileTab('preview')}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              mobileTab === 'preview' ? 'bg-blue-600 text-white' : 'text-slate-400'
            }`}
          >
            Live App
          </button>
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-2">
          {/* Panel Visibility Buttons (Desktop) */}
          <div className="hidden md:flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              onClick={toggleLeftPanel}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                !isLeftCollapsed ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'
              }`}
              title="Toggle Left: Project Files"
            >
              <Code2 className="h-3 w-3" />
              <span>Files</span>
            </button>
            <button
              onClick={toggleCenterPanel}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                !isCenterCollapsed ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'
              }`}
              title="Toggle Center: AI Dev Chat"
            >
              <Terminal className="h-3 w-3" />
              <span>Chat</span>
            </button>
            <button
              onClick={() => setIsFullscreenPreview(!isFullscreenPreview)}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                isFullscreenPreview ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Maximize App Preview"
            >
              <Eye className="h-3 w-3" />
              <span>Preview</span>
            </button>
          </div>

          {/* Download Full Backup ZIP */}
          <a
            href="/api/export/project-zip"
            download="multiplayer-ai-project.zip"
            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-400 hover:bg-emerald-900/50 hover:text-emerald-300 transition-colors"
            title="Download complete project ZIP backup"
          >
            <Download className="h-3 w-3" />
            <span className="hidden sm:inline">Backup ZIP</span>
          </a>

          {/* Reset Layout */}
          <button
            onClick={handleResetLayout}
            className="hidden xl:flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
            title="Reset to 3-column default"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Layout</span>
          </button>

          {/* Switch to Full App View */}
          <button
            onClick={onExitStudioMode}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors shadow-md shadow-blue-600/20"
            title="Exit 3-panel studio to view Fullscreen App"
          >
            <span>Fullscreen App</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 overflow-hidden relative">
        {/* DESKTOP THREE-COLUMN WORKSPACE */}
        <div className="hidden md:flex h-full w-full overflow-hidden">
          {/* COLUMN 1: LEFT FILE EXPLORER */}
          {!isFullscreenPreview && (
            <div
              style={{
                width: isLeftCollapsed ? '0%' : `${leftWidth}%`,
                display: isLeftCollapsed ? 'none' : 'block',
              }}
              className="h-full shrink-0 transition-all duration-150 overflow-hidden"
            >
              <StudioFileExplorer
                files={files}
                projectSummary={projectSummary}
                isLoading={isLoadingFiles}
                onRefresh={loadFiles}
                activeFilePath={selectedFilePath}
                onSelectFile={(f) => setSelectedFilePath(f.path)}
              />
            </div>
          )}

          {/* COLLAPSED LEFT INDICATOR TAB */}
          {!isFullscreenPreview && isLeftCollapsed && (
            <button
              onClick={toggleLeftPanel}
              className="w-5 h-full bg-slate-900 hover:bg-slate-800 border-r border-slate-800 flex items-center justify-center text-slate-500 hover:text-white transition-colors cursor-pointer shrink-0"
              title="Expand Files Panel"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}

          {/* COLUMN 2: CENTER AI DEV CHAT */}
          {!isFullscreenPreview && (
            <div
              style={{
                width: isCenterCollapsed ? '0%' : `${centerWidth}%`,
                display: isCenterCollapsed ? 'none' : 'block',
              }}
              className="h-full shrink-0 transition-all duration-150 overflow-hidden"
            >
              <StudioDevChat
                activeFilePath={selectedFilePath}
                onSelectFile={(p) => setSelectedFilePath(p)}
                onRefreshPreview={() => {}}
              />
            </div>
          )}

          {/* COLLAPSED CENTER INDICATOR TAB */}
          {!isFullscreenPreview && isCenterCollapsed && (
            <button
              onClick={toggleCenterPanel}
              className="w-5 h-full bg-slate-900 hover:bg-slate-800 border-r border-slate-800 flex items-center justify-center text-slate-500 hover:text-white transition-colors cursor-pointer shrink-0"
              title="Expand Dev Chat Panel"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}

          {/* COLUMN 3: RIGHT LIVE APPLICATION PREVIEW */}
          <div className="flex-1 h-full min-w-0 overflow-hidden">
            <StudioLivePreview
              activeTabName={activeTabName}
              isFullscreen={isFullscreenPreview}
              onToggleFullscreen={() => setIsFullscreenPreview(!isFullscreenPreview)}
            >
              {children}
            </StudioLivePreview>
          </div>
        </div>

        {/* MOBILE WORKSPACE (TABBED SWITCHING) */}
        <div className="flex md:hidden h-full w-full overflow-hidden">
          {mobileTab === 'files' && (
            <div className="h-full w-full">
              <StudioFileExplorer
                files={files}
                projectSummary={projectSummary}
                isLoading={isLoadingFiles}
                onRefresh={loadFiles}
                activeFilePath={selectedFilePath}
                onSelectFile={(f) => {
                  setSelectedFilePath(f.path);
                  setMobileTab('chat');
                }}
              />
            </div>
          )}

          {mobileTab === 'chat' && (
            <div className="h-full w-full">
              <StudioDevChat
                activeFilePath={selectedFilePath}
                onSelectFile={(p) => setSelectedFilePath(p)}
              />
            </div>
          )}

          {mobileTab === 'preview' && (
            <div className="h-full w-full">
              <StudioLivePreview activeTabName={activeTabName}>
                {children}
              </StudioLivePreview>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
