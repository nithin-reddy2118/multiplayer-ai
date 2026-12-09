import React, { useState } from 'react';
import {
  RefreshCw,
  Maximize2,
  Minimize2,
  Smartphone,
  Tablet,
  Monitor,
  ExternalLink,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface StudioLivePreviewProps {
  children: React.ReactNode;
  activeTabName?: string;
  onRefresh?: () => void;
  onToggleFullscreen?: () => void;
  isFullscreen?: boolean;
}

export const StudioLivePreview: React.FC<StudioLivePreviewProps> = ({
  children,
  activeTabName = 'chat',
  onRefresh,
  onToggleFullscreen,
  isFullscreen,
}) => {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    if (onRefresh) onRefresh();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const getViewportWidth = () => {
    switch (viewportMode) {
      case 'mobile':
        return 'max-w-[390px]';
      case 'tablet':
        return 'max-w-[768px]';
      default:
        return 'w-full';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 overflow-hidden light:bg-slate-100">
      {/* Top Preview Action Bar */}
      <div className="px-3 py-2 border-b border-slate-800 light:border-slate-200 bg-slate-900/90 light:bg-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center gap-1.5 text-xs font-bold text-white light:text-slate-900 shrink-0">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Live App Preview</span>
          </span>

          {/* URL Route Bar */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-lg bg-slate-950/80 px-2.5 py-1 text-[11px] font-mono text-slate-400 border border-slate-800 light:bg-slate-50 light:border-slate-200 truncate">
            <span className="text-slate-500">app://multiplayer-ai/</span>
            <span className="text-blue-400 font-semibold">{activeTabName}</span>
          </div>
        </div>

        {/* Viewport & Controls */}
        <div className="flex items-center gap-1.5">
          {/* Responsive Viewport Buttons */}
          <div className="hidden md:flex items-center rounded-lg border border-slate-800 bg-slate-950 p-0.5 light:border-slate-200 light:bg-slate-100">
            <button
              onClick={() => setViewportMode('desktop')}
              className={`p-1 rounded transition-colors ${
                viewportMode === 'desktop'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Desktop Viewport (100%)"
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewportMode('tablet')}
              className={`p-1 rounded transition-colors ${
                viewportMode === 'tablet'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Tablet Viewport (768px)"
            >
              <Tablet className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewportMode('mobile')}
              className={`p-1 rounded transition-colors ${
                viewportMode === 'mobile'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Mobile Viewport (390px)"
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Refresh Preview */}
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-700 light:bg-white light:border-slate-200 light:text-slate-700 transition-colors"
            title="Refresh Live Preview"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
          </button>

          {/* Fullscreen Preview Toggle */}
          {onToggleFullscreen && (
            <button
              onClick={onToggleFullscreen}
              className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-700 light:bg-white light:border-slate-200 light:text-slate-700 transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Preview'}
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5 text-blue-400" />}
            </button>
          )}
        </div>
      </div>

      {/* Main Preview Container */}
      <div className="flex-1 overflow-auto bg-slate-950 flex items-start justify-center p-0 md:p-1 transition-all">
        <div
          className={`h-full transition-all duration-200 overflow-hidden flex flex-col ${getViewportWidth()} ${
            viewportMode !== 'desktop'
              ? 'my-auto shadow-2xl rounded-2xl border border-slate-700 bg-slate-950 max-h-[96%]'
              : 'w-full'
          }`}
        >
          {isRefreshing ? (
            <div className="flex flex-1 items-center justify-center bg-slate-950 text-slate-400">
              <div className="flex flex-col items-center gap-2">
                <RefreshCw className="h-6 w-6 animate-spin text-blue-400" />
                <span className="text-xs font-mono">Syncing live application state...</span>
              </div>
            </div>
          ) : (
            <div className="flex-1 h-full w-full overflow-hidden flex flex-col">{children}</div>
          )}
        </div>
      </div>
    </div>
  );
};
