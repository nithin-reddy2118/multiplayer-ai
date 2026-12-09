import React, { useState } from 'react';
import {
  Folder,
  FolderOpen,
  FileCode,
  FileText,
  FileSpreadsheet,
  Settings,
  Palette,
  Search,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Code2,
  Box,
  Layers,
  Database,
  Eye,
  X,
  Copy,
  Check,
  Sparkles,
} from 'lucide-react';
import type { DevFileNode } from '../../types/index.ts';

interface StudioFileExplorerProps {
  files: DevFileNode[];
  projectSummary: any;
  isLoading?: boolean;
  onRefresh?: () => void;
  onSelectFile?: (file: DevFileNode) => void;
  activeFilePath?: string;
}

export const StudioFileExplorer: React.FC<StudioFileExplorerProps> = ({
  files,
  projectSummary,
  isLoading,
  onRefresh,
  onSelectFile,
  activeFilePath,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(['src', 'src/components', 'src/components/chat', 'src/components/studio', 'src/server', 'src/services'])
  );
  const [inspectingFile, setInspectingFile] = useState<{ path: string; content: string; lines: number; size: string } | null>(null);
  const [isFetchingContent, setIsFetchingContent] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const toggleFolder = (folderPath: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderPath)) {
        next.delete(folderPath);
      } else {
        next.add(folderPath);
      }
      return next;
    });
  };

  const handleFileClick = async (file: DevFileNode) => {
    if (onSelectFile) onSelectFile(file);

    setIsFetchingContent(true);
    try {
      const res = await fetch(`/api/dev/file-content?path=${encodeURIComponent(file.path)}`);
      const data = await res.json();
      if (data.content) {
        setInspectingFile({
          path: file.path,
          content: data.content,
          lines: data.lines,
          size: data.sizeFormatted,
        });
      }
    } catch (err) {
      console.error('Failed to load file content:', err);
    } finally {
      setIsFetchingContent(false);
    }
  };

  const handleCopyCode = () => {
    if (!inspectingFile) return;
    navigator.clipboard.writeText(inspectingFile.content);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const getFileIcon = (node: DevFileNode) => {
    if (node.type === 'directory') {
      return expandedFolders.has(node.path) ? (
        <FolderOpen className="h-4 w-4 text-amber-400 shrink-0" />
      ) : (
        <Folder className="h-4 w-4 text-amber-400 shrink-0" />
      );
    }

    switch (node.category) {
      case 'component':
        return <Box className="h-3.5 w-3.5 text-blue-400 shrink-0" />;
      case 'service':
        return <Layers className="h-3.5 w-3.5 text-emerald-400 shrink-0" />;
      case 'backend':
        return <Database className="h-3.5 w-3.5 text-purple-400 shrink-0" />;
      case 'config':
        return <Settings className="h-3.5 w-3.5 text-slate-400 shrink-0" />;
      case 'style':
        return <Palette className="h-3.5 w-3.5 text-rose-400 shrink-0" />;
      default:
        return <FileCode className="h-3.5 w-3.5 text-cyan-400 shrink-0" />;
    }
  };

  // Filter tree recursively
  const filterNodes = (nodes: DevFileNode[], query: string): DevFileNode[] => {
    if (!query) return nodes;
    const lower = query.toLowerCase();
    const result: DevFileNode[] = [];

    for (const node of nodes) {
      if (node.type === 'file') {
        if (node.name.toLowerCase().includes(lower) || node.path.toLowerCase().includes(lower)) {
          result.push(node);
        }
      } else if (node.type === 'directory' && node.children) {
        const matchingChildren = filterNodes(node.children, query);
        if (matchingChildren.length > 0 || node.name.toLowerCase().includes(lower)) {
          result.push({
            ...node,
            children: matchingChildren,
          });
        }
      }
    }
    return result;
  };

  const filteredTree = filterNodes(files, searchQuery);

  const renderTree = (nodes: DevFileNode[], depth = 0) => {
    return (
      <div className="space-y-0.5">
        {nodes.map((node) => {
          const isDir = node.type === 'directory';
          const isExpanded = expandedFolders.has(node.path);
          const isActive = activeFilePath === node.path;

          return (
            <div key={node.path}>
              <div
                onClick={() => {
                  if (isDir) {
                    toggleFolder(node.path);
                  } else {
                    handleFileClick(node);
                  }
                }}
                style={{ paddingLeft: `${depth * 14 + 10}px` }}
                className={`group flex items-center justify-between py-1.5 pr-2 rounded-lg cursor-pointer text-xs font-mono transition-colors select-none ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-300 font-semibold border-l-2 border-blue-500'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white light:text-slate-700 light:hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {isDir ? (
                    <span className="text-slate-500">
                      {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    </span>
                  ) : (
                    <span className="w-3.5" />
                  )}
                  {getFileIcon(node)}
                  <span className="truncate">{node.name}</span>
                </div>

                {node.type === 'file' && (
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] text-slate-500">{node.sizeFormatted}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFileClick(node);
                      }}
                      className="p-0.5 rounded text-slate-400 hover:text-blue-400 hover:bg-slate-700/60"
                      title="Inspect Code"
                    >
                      <Eye className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              {isDir && isExpanded && node.children && (
                <div>{renderTree(node.children, depth + 1)}</div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/90 border-r border-slate-800 light:bg-white light:border-slate-200">
      {/* Panel Header */}
      <div className="p-3 border-b border-slate-800 light:border-slate-200 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-blue-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white light:text-slate-900">
              Project Explorer
            </h3>
          </div>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              title="Refresh Files"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
            </button>
          )}
        </div>

        {/* Project Meta Pill */}
        <div className="flex items-center justify-between text-[11px] font-mono rounded-lg bg-slate-950/60 px-2.5 py-1.5 border border-slate-800 light:bg-slate-50 light:border-slate-200">
          <span className="text-slate-400 truncate">{projectSummary?.name || 'MULTIPLAYER AI'}</span>
          <span className="text-emerald-400 font-semibold">{projectSummary?.totalFiles || 28} files</span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files..."
            className="w-full rounded-lg border border-slate-800 bg-slate-950/80 pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* File Tree List */}
      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin">
        {filteredTree.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500">No matching files found</div>
        ) : (
          renderTree(filteredTree)
        )}
      </div>

      {/* Project Status Bar */}
      <div className="p-2.5 border-t border-slate-800 light:border-slate-200 bg-slate-950/50 light:bg-slate-50 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Vite 8 · Port 3000</span>
        </span>
        <span>Clean TypeScript</span>
      </div>

      {/* Code Inspection Modal */}
      {inspectingFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="flex flex-col w-full max-w-4xl h-[80vh] rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden light:bg-white light:border-slate-300">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 light:border-slate-200 bg-slate-900/60 light:bg-slate-100">
              <div className="flex items-center gap-2 font-mono text-xs text-slate-200 light:text-slate-800">
                <FileCode className="h-4 w-4 text-blue-400" />
                <span className="font-bold">{inspectingFile.path}</span>
                <span className="text-slate-500 text-[11px]">
                  ({inspectingFile.lines} lines · {inspectingFile.size})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white hover:border-slate-600 transition-colors"
                >
                  {copiedCode ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => setInspectingFile(null)}
                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Code Content View */}
            <div className="flex-1 overflow-auto p-4 bg-slate-950 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre scrollbar-thin select-text">
              {inspectingFile.content.split('\n').map((line, idx) => (
                <div key={idx} className="flex hover:bg-slate-900/70 py-0.5">
                  <span className="w-12 text-slate-600 text-right pr-4 select-none shrink-0">{idx + 1}</span>
                  <span className="flex-1">{line || ' '}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
