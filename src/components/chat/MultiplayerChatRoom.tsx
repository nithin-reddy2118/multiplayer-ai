import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Scale,
  FileText,
  FileCode,
  Layers,
  CheckSquare,
  Shield,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Send,
  AtSign,
  Paperclip,
  Users2,
  ListPlus,
  MoreHorizontal,
  Crown,
  Plus,
  Check,
  Terminal,
  Search,
  Image as ImageIcon,
  FileSearch,
  BarChart2,
  AlertTriangle,
  Coins,
  Bot,
  UserPlus,
  RefreshCw,
  Sparkles,
  CheckCircle,
  X,
  FileCheck,
  Zap,
  Gift,
  HelpCircle,
  Download,
} from 'lucide-react';
import type { ChatRoom, ChatMessage, ModelInfo, RiskItem, FileItem } from '../../types/index.ts';

interface MultiplayerChatRoomProps {
  room: ChatRoom;
  messages: ChatMessage[];
  models: ModelInfo[];
  risks: RiskItem[];
  files: FileItem[];
  coinBalance: number;
  onSendMessage: (
    prompt: string,
    targetModelIds: string[],
    executionMode: 'real' | 'demo',
    routerMode: string,
    attachments?: any[]
  ) => Promise<void>;
  onNavigateCompare: () => void;
  onNavigateToProviders: () => void;
  onApproveRisk: (riskId: string) => Promise<void>;
  onRejectRisk: (riskId: string) => Promise<void>;
  onOpenInvite: () => void;
}

export const MultiplayerChatRoom: React.FC<MultiplayerChatRoomProps> = ({
  room,
  messages,
  models,
  risks,
  files,
  coinBalance,
  onSendMessage,
  onNavigateCompare,
  onNavigateToProviders,
  onApproveRisk,
  onRejectRisk,
  onOpenInvite,
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'files' | 'context' | 'tasks' | 'audit'>('chat');
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [selectedModelIds, setSelectedModelIds] = useState<string[]>(
    room.selectedModelIds && room.selectedModelIds.length > 0
      ? room.selectedModelIds
      : ['gemini-3.8-flash', 'claude-3-5-sonnet']
  );
  const [executionMode, setExecutionMode] = useState<'real' | 'demo'>('real');
  const [compareMultiEnabled, setCompareMultiEnabled] = useState<boolean>(
    room.routerMode === 'compare_multi' || room.routerMode === 'broadcast'
  );

  const [inputPrompt, setInputPrompt] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showMentionMenu, setShowMentionMenu] = useState(false);
  const [showFileAttachModal, setShowFileAttachModal] = useState(false);
  const [selectedAttachments, setSelectedAttachments] = useState<FileItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messageRatings, setMessageRatings] = useState<{ [id: string]: 'up' | 'down' }>({});
  const [activeTools, setActiveTools] = useState<string[]>(room.enabledTools || ['Code Interpreter & Sandbox', 'Web Search Grounding']);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeSingleModelId = selectedModelIds[0] || models[0]?.id || 'gemini-3.8-flash';
  const activeSingleModel = models.find((m) => m.id === activeSingleModelId);
  const activeSingleModelName = activeSingleModel?.name || activeSingleModelId;

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const toggleModelSelection = (modelId: string) => {
    if (!compareMultiEnabled) {
      setSelectedModelIds((prev) => [modelId, ...prev.filter((id) => id !== modelId)]);
      setModelDropdownOpen(false);
      return;
    }
    setSelectedModelIds((prev) => {
      if (prev.includes(modelId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== modelId);
      } else {
        return [...prev, modelId];
      }
    });
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputPrompt.trim() || isSending) return;

    const text = inputPrompt.trim();
    setInputPrompt('');
    setIsSending(true);

    try {
      const targets = compareMultiEnabled ? selectedModelIds : [activeSingleModelId];
      const attached = selectedAttachments.map((f) => ({ name: f.name, size: f.sizeFormatted, type: f.type }));
      setSelectedAttachments([]);
      const effectiveMode = compareMultiEnabled ? 'compare_multi' : 'manual';
      await onSendMessage(text, targets, executionMode, effectiveMode, attached);
    } catch (err) {
      console.error('Failed to send prompt:', err);
    } finally {
      setIsSending(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRate = (id: string, type: 'up' | 'down') => {
    setMessageRatings((prev) => ({
      ...prev,
      [id]: prev[id] === type ? undefined! : type,
    }));
  };

  const toggleTool = (toolName: string) => {
    setActiveTools((prev) =>
      prev.includes(toolName) ? prev.filter((t) => t !== toolName) : [...prev, toolName]
    );
  };

  const exportChatTranscript = () => {
    let transcript = `# MULTIPLAYER AI — Room Transcript: ${room.name}\nExported: ${new Date().toLocaleString()}\n\n`;
    messages.forEach((m) => {
      transcript += `### [${m.senderName}] — ${m.timestamp}\n${m.content}\n\n---\n\n`;
    });
    const blob = new Blob([transcript], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${room.name.toLowerCase().replace(/\s+/g, '-')}-transcript.md`;
    a.click();
  };

  const toolsList = [
    { name: 'Code Interpreter & Sandbox', desc: 'Execute code safely', icon: Terminal },
    { name: 'Web Search Grounding', desc: 'Real-time facts & links', icon: Search },
    { name: 'Image & Asset Synthesis', desc: 'Generate visual assets', icon: ImageIcon },
    { name: 'File & Document Analyzer', desc: 'Extract context docs', icon: FileSearch },
    { name: 'Data & Telemetry Analytics', desc: 'Cost & speed metrics', icon: BarChart2 },
  ];

  const pendingRisks = risks.filter((r) => r.status === 'pending');

  return (
    <div className="flex flex-1 h-[calc(100vh-4rem)] overflow-hidden">
      {/* Main Chat Workspace */}
      <div className="flex flex-1 flex-col overflow-hidden bg-slate-950 light:bg-white">
        {/* Workspace Subheader with Model Picker, Execution Mode, Router, and Tabs */}
        <div className="flex flex-wrap h-auto min-h-12 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/60 px-4 py-1.5 gap-2 light:border-slate-200 light:bg-slate-100/70">
          {/* Left: Model Selector & Real/Demo Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Model Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
                className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-blue-500 light:border-slate-300 light:bg-white light:text-slate-800 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                <span className="font-semibold">
                  {!compareMultiEnabled
                    ? activeSingleModelName
                    : selectedModelIds.length === 1
                    ? activeSingleModelName
                    : `${selectedModelIds.length} Models Selected`}
                </span>
                <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform ${modelDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Popover */}
              {modelDropdownOpen && (
                <div className="absolute top-full left-0 z-50 mt-1.5 w-72 rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-xl backdrop-blur-md light:border-slate-200 light:bg-white">
                  <div className="px-2 py-1.5 text-xs font-semibold text-slate-400 border-b border-slate-800 light:border-slate-200 mb-1 flex justify-between">
                    <span>{compareMultiEnabled ? 'Select Models to Compare' : 'Select AI Model'}</span>
                    <span className="text-[10px] text-blue-400">
                      {compareMultiEnabled ? `${selectedModelIds.length} Active` : 'Manual'}
                    </span>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-1">
                    {models.map((m) => {
                      const isSelected = compareMultiEnabled
                        ? selectedModelIds.includes(m.id)
                        : activeSingleModelId === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => toggleModelSelection(m.id)}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-left transition-colors ${
                            isSelected
                              ? 'bg-blue-600/15 text-blue-400 font-medium border border-blue-500/30'
                              : 'text-slate-300 hover:bg-slate-800 light:text-slate-700 light:hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] text-white ${m.avatarBg}`}>
                              {m.provider[0]}
                            </span>
                            <div className="truncate">
                              <p className="truncate font-medium">{m.name}</p>
                              <p className="text-[10px] text-slate-500 truncate">
                                {m.provider} {m.connected ? '· Key Ready' : '· Needs Key'} {m.isFree ? '· Free' : ''}
                              </p>
                            </div>
                          </div>
                          {isSelected && <Check className="h-4 w-4 text-blue-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between px-1">
                    <span>{compareMultiEnabled ? 'Multi-model comparison' : 'Manual selection active'}</span>
                    <button
                      onClick={() => setModelDropdownOpen(false)}
                      className="text-blue-400 hover:underline font-medium"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* REAL vs DEMO Execution Switcher */}
            <div className="flex items-center rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-xs light:border-slate-300 light:bg-slate-200">
              <button
                onClick={() => setExecutionMode('real')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  executionMode === 'real'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white light:text-slate-600'
                }`}
                title="Uses actual connected AI provider APIs"
              >
                REAL API
              </button>
              <button
                onClick={() => setExecutionMode('demo')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  executionMode === 'demo'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white light:text-slate-600'
                }`}
                title="Simulated high-fidelity output for testing without keys"
              >
                DEMO MODE
              </button>
            </div>

            {/* Single Model (Manual) vs Compare Multiple Toggle */}
            <div className="flex items-center rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-xs light:border-slate-300 light:bg-slate-200">
              <button
                type="button"
                onClick={() => setCompareMultiEnabled(false)}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  !compareMultiEnabled
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white light:text-slate-600'
                }`}
                title="Send prompt strictly to your selected AI model"
              >
                <Sparkles className="h-3 w-3" />
                <span>Single Model (Manual)</span>
              </button>
              <button
                type="button"
                onClick={() => setCompareMultiEnabled(true)}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  compareMultiEnabled
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white light:text-slate-600'
                }`}
                title="Send one message to multiple selected models concurrently"
              >
                <Zap className="h-3 w-3" />
                <span>Compare Multiple</span>
              </button>
            </div>
          </div>

          {/* Right: Sub-tab navigation and Export */}
          <div className="flex items-center gap-1">
            <button
              onClick={exportChatTranscript}
              className="hidden lg:flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 hover:text-white"
              title="Export Markdown Transcript"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </button>

            {[
              { id: 'chat', label: 'Chat', icon: FileText },
              { id: 'files', label: 'Files', icon: FileCode },
              { id: 'context', label: 'Shared Context', icon: Layers },
              { id: 'tasks', label: 'Tasks', icon: CheckSquare },
              { id: 'audit', label: 'Audit Log', icon: Shield },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-800 text-blue-400 light:bg-slate-200 light:text-blue-600'
                      : 'text-slate-400 hover:text-slate-200 light:hover:text-slate-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Views */}
        {activeTab === 'chat' && (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 lg:px-8">
              {/* Active models banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/30 px-4 py-2 text-xs text-slate-400 light:border-slate-200 light:bg-slate-50">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${executionMode === 'real' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  <span>
                    Mode: <strong className="text-white light:text-slate-900">{executionMode === 'real' ? 'Live Real API' : 'Simulated Demo'}</strong>
                    {' '}· Selection: <strong className="text-blue-400">{compareMultiEnabled ? 'Compare Multiple' : 'Manual Single Model'}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {(compareMultiEnabled ? selectedModelIds : [activeSingleModelId]).map((id) => {
                    const m = models.find((model) => model.id === id);
                    return (
                      <span
                        key={id}
                        className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 border border-slate-700/60 light:bg-white light:border-slate-200 light:text-slate-700"
                      >
                        {m?.name || id}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Message List */}
              {messages.map((msg) => {
                const isUser = msg.senderType === 'user';
                const isAgent = msg.senderType === 'agent';
                const isModel = msg.senderType === 'model';

                if (isUser) {
                  return (
                    <div key={msg.id} className="flex items-start gap-3 justify-end">
                      <div className="flex flex-col items-end max-w-2xl">
                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                          <span className="font-semibold text-slate-200 light:text-slate-800">{msg.senderName}</span>
                          <span>{msg.timestamp}</span>
                        </div>
                        <div className="rounded-2xl rounded-tr-xs bg-blue-600 px-4 py-3 text-sm text-white shadow-sm">
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mt-2 space-y-1 border-t border-blue-500/50 pt-2">
                              {msg.attachments.map((att, i) => (
                                <div key={i} className="flex items-center gap-1.5 text-xs text-blue-100">
                                  <Paperclip className="h-3 w-3" />
                                  <span>{att.name}</span>
                                  <span className="text-blue-200">({att.size})</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                        {msg.senderName[0]}
                      </div>
                    </div>
                  );
                }

                if (isAgent) {
                  return (
                    <div key={msg.id} className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div className="flex-1 max-w-3xl space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-semibold text-blue-400">{msg.senderName}</span>
                          <span>{msg.timestamp}</span>
                        </div>
                        <div className="rounded-xl border border-blue-500/30 bg-blue-950/20 p-4 light:bg-blue-50/50 light:border-blue-200">
                          <p className="text-xs text-slate-300 light:text-slate-700">{msg.content}</p>
                        </div>
                      </div>
                    </div>
                  );
                }

                // AI Model Message
                const modelData = models.find((m) => m.id === msg.modelId);
                const isRatedUp = messageRatings[msg.id] === 'up';
                const isRatedDown = messageRatings[msg.id] === 'down';

                return (
                  <div key={msg.id} className="flex items-start gap-3">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow-xs ${modelData?.avatarBg || 'bg-slate-700'}`}>
                      <Sparkles className="h-4 w-4" />
                    </div>

                    <div className="flex-1 max-w-3xl space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white light:text-slate-900">{msg.modelName || msg.senderName}</span>
                          <span className="text-slate-500 font-mono text-[11px]">({msg.providerName || modelData?.provider})</span>
                          <span>{msg.timestamp}</span>

                          {msg.isRealApi ? (
                            <span className="rounded bg-emerald-950/80 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-400 border border-emerald-500/30">
                              LIVE API
                            </span>
                          ) : msg.isError ? (
                            <span className="rounded bg-rose-950/80 px-1.5 py-0.5 text-[9px] font-semibold text-rose-400 border border-rose-500/30">
                              API NOTICE
                            </span>
                          ) : (
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold text-amber-400 border border-amber-500/30">
                              SIMULATED DEMO
                            </span>
                          )}
                        </div>

                        {/* Telemetry info */}
                        {msg.responseTimeMs && (
                          <div className="hidden sm:flex items-center gap-2 font-mono text-[10px] text-slate-500">
                            <span>{msg.responseTimeMs}ms</span>
                            <span>·</span>
                            <span>{msg.tokenCount} tokens</span>
                            <span>·</span>
                            <span>{msg.tokensPerSec} t/s</span>
                          </div>
                        )}
                      </div>

                      {/* Content Card */}
                      <div
                        className={`rounded-2xl rounded-tl-xs border p-4 text-sm shadow-sm ${
                          msg.isError
                            ? 'border-rose-500/40 bg-rose-950/20 text-rose-200'
                            : 'border-slate-800 bg-slate-900/70 text-slate-200 light:border-slate-200 light:bg-slate-50 light:text-slate-800'
                        }`}
                      >
                        <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap leading-relaxed">
                          {msg.content}
                        </div>

                        {/* If missing key or error: provide direct actions */}
                        {msg.isError && (
                          <div className="mt-3 flex items-center gap-2 pt-2 border-t border-rose-500/20">
                            <button
                              onClick={onNavigateToProviders}
                              className="rounded bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500"
                            >
                              Connect Provider Key in Provider Hub
                            </button>
                            <button
                              onClick={() => setExecutionMode('demo')}
                              className="rounded border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300 hover:text-white"
                            >
                              Switch to Demo Mode
                            </button>
                          </div>
                        )}

                        {/* Card Action Footer */}
                        {!msg.isError && (
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 light:border-slate-200">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleRate(msg.id, 'up')}
                                className={`rounded p-1.5 transition-colors ${
                                  isRatedUp ? 'text-emerald-400 bg-emerald-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                                title="Helpful"
                              >
                                <ThumbsUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleRate(msg.id, 'down')}
                                className={`rounded p-1.5 transition-colors ${
                                  isRatedDown ? 'text-rose-400 bg-rose-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                                title="Not helpful"
                              >
                                <ThumbsDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleCopy(msg.id, msg.content)}
                                className="rounded p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                                title="Copy response"
                              >
                                {copiedId === msg.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                              </button>
                            </div>

                            {/* Model badge */}
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 light:border-slate-300 light:bg-white light:text-slate-700">
                                <span className={`h-1.5 w-1.5 rounded-full ${modelData?.avatarBg || 'bg-blue-500'}`} />
                                Using {msg.modelName || msg.senderName}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-center gap-3 text-xs text-slate-400 animate-pulse">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-200">
                      {compareMultiEnabled
                        ? `Sending to ${selectedModelIds.length} selected models (${executionMode === 'real' ? 'Live API calls' : 'Demo simulation'})...`
                        : `Querying ${activeSingleModelName} (${executionMode === 'real' ? 'Live API call' : 'Demo simulation'})...`}
                    </span>
                    <p className="text-[11px] text-slate-500">Using your manually selected model configuration</p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Composer Bar */}
            <div className="border-t border-slate-800 bg-slate-900/90 p-4 backdrop-blur-sm light:border-slate-200 light:bg-white">
              {/* Selected attachments chips */}
              {selectedAttachments.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {selectedAttachments.map((file) => (
                    <span
                      key={file.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-950/40 px-2.5 py-1 text-xs text-blue-300"
                    >
                      <FileCheck className="h-3.5 w-3.5 text-blue-400" />
                      <span>{file.name}</span>
                      <button
                        onClick={() => setSelectedAttachments((prev) => prev.filter((f) => f.id !== file.id))}
                        className="text-slate-400 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <form onSubmit={handleSend} className="space-y-2">
                {/* Mode Indicator Strip */}
                <div className="flex items-center justify-between text-[11px] font-mono px-1">
                  <div className="flex items-center gap-1.5">
                    {compareMultiEnabled ? (
                      <span className="flex items-center gap-1 text-amber-400 font-semibold">
                        <Zap className="h-3 w-3" />
                        <span>Compare Multiple Models ({selectedModelIds.length} selected)</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-blue-400 font-semibold">
                        <Sparkles className="h-3 w-3" />
                        <span>
                          Manual Model: {activeSingleModelName}
                          {activeSingleModel?.provider ? ` (${activeSingleModel.provider})` : ''}
                        </span>
                      </span>
                    )}
                  </div>
                  <span className="hidden sm:inline text-slate-500 text-[10px]">
                    {compareMultiEnabled
                      ? 'Concurrent multi-model broadcast'
                      : 'Strictly uses your selected model & API key'}
                  </span>
                </div>

                <div className="relative flex items-center rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 shadow-inner focus-within:border-blue-500 light:border-slate-300 light:bg-slate-50">
                  <input
                    type="text"
                    value={inputPrompt}
                    onChange={(e) => setInputPrompt(e.target.value)}
                    placeholder={
                      compareMultiEnabled
                        ? `Send prompt to ${selectedModelIds.length} selected models (${executionMode === 'real' ? 'Real API' : 'Demo'})...`
                        : `Ask ${activeSingleModelName} (${executionMode === 'real' ? 'Real API' : 'Demo'})...`
                    }
                    className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-hidden light:text-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={!inputPrompt.trim() || isSending}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40 transition-colors shadow-xs"
                    title={compareMultiEnabled ? 'Send to selected models' : `Send to ${activeSingleModelName}`}
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>

                {/* Quick Action Chips */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {/* @Mention */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowMentionMenu(!showMentionMenu)}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white light:border-slate-200 light:bg-slate-100 light:text-slate-700"
                      >
                        <AtSign className="h-3.5 w-3.5 text-blue-400" />
                        <span>Mention</span>
                      </button>

                      {showMentionMenu && (
                        <div className="absolute bottom-full left-0 mb-2 w-48 rounded-lg border border-slate-700 bg-slate-900 p-1.5 shadow-xl light:bg-white light:border-slate-200 z-50">
                          <p className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase">Mention Model</p>
                          {models.slice(0, 5).map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                setInputPrompt((prev) => `@${m.name} ${prev}`);
                                setShowMentionMenu(false);
                              }}
                              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-xs text-slate-200 hover:bg-slate-800 text-left light:text-slate-800 light:hover:bg-slate-100"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                              <span className="truncate">{m.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Attach File */}
                    <button
                      type="button"
                      onClick={() => setShowFileAttachModal(true)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white light:border-slate-200 light:bg-slate-100 light:text-slate-700"
                    >
                      <Paperclip className="h-3.5 w-3.5 text-amber-400" />
                      <span>Attach File</span>
                    </button>

                    {/* Add Task */}
                    <button
                      type="button"
                      onClick={() => {
                        if (inputPrompt) {
                          setInputPrompt((prev) => `[TASK]: ${prev}`);
                        } else {
                          setInputPrompt('[TASK]: Review codebase for memory optimization');
                        }
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white light:border-slate-200 light:bg-slate-100 light:text-slate-700"
                    >
                      <ListPlus className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Add Task</span>
                    </button>

                    {/* Compare Shortcut */}
                    <button
                      type="button"
                      onClick={onNavigateCompare}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white light:border-slate-200 light:bg-slate-100 light:text-slate-700"
                    >
                      <Scale className="h-3.5 w-3.5 text-indigo-400" />
                      <span>Compare Models</span>
                    </button>
                  </div>

                  <span className="text-[11px] font-mono text-slate-500">
                    Selected: {compareMultiEnabled ? `${selectedModelIds.length} models` : activeSingleModelName} · {executionMode.toUpperCase()} MODE
                  </span>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tab 2: Files */}
        {activeTab === 'files' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white light:text-slate-900">Room Documents & Knowledge Base</h3>
                <p className="text-xs text-slate-400">Attached files are indexed for all connected AI models</p>
              </div>
              <button
                onClick={() => setShowFileAttachModal(true)}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Attach Document</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {files.map((file) => (
                <div key={file.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3 light:border-slate-200 light:bg-slate-50">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-blue-400 light:bg-slate-200">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-200 light:text-slate-800">{file.name}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{file.sizeFormatted} · Uploaded by {file.uploadedBy}</p>
                    </div>
                  </div>
                  <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    Indexed
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Shared Context */}
        {activeTab === 'context' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <h3 className="text-sm font-bold text-white light:text-slate-900">Room Shared Context & System Instructions</h3>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3 light:border-slate-200 light:bg-slate-50">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Workspace Directives (Sent to all models)</label>
              <textarea
                readOnly
                rows={5}
                value="You are an expert AI collaborator participating in 'Project Alpha'. You assist a cross-functional team of researchers, software architects, and product leads. Emphasize concise executive summaries, production-ready TypeScript code, and clear citations."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-xs text-slate-300 font-mono light:border-slate-300 light:bg-white light:text-slate-800"
              />
              <p className="text-[11px] text-slate-500">Shared context is automatically injected as system instruction for multi-model queries.</p>
            </div>
          </div>
        )}

        {/* Tab 4: Tasks */}
        {activeTab === 'tasks' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <h3 className="text-sm font-bold text-white light:text-slate-900">Room Tasks & AI Assignments</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3 light:border-slate-200 light:bg-slate-50">
                <div className="flex items-center gap-2">
                  <CheckSquare className="h-4 w-4 text-emerald-400" />
                  <div>
                    <p className="text-xs font-semibold text-white light:text-slate-900">EU AI Act compliance matrix</p>
                    <p className="text-[10px] text-slate-400">Assigned to: Research Assistant · High Priority</p>
                  </div>
                </div>
                <span className="text-[10px] rounded bg-amber-500/10 text-amber-400 px-2 py-0.5 border border-amber-500/20">In Progress</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Audit Log */}
        {activeTab === 'audit' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <h3 className="text-sm font-bold text-white light:text-slate-900">Room Audit Log & Coin Ledger</h3>
            <div className="space-y-2 font-mono text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-2.5 text-slate-300 flex justify-between">
                <span>10:24 AM — Broadcast to 3 models (GPT-4o, Claude 3.5, Gemini 3.8)</span>
                <span className="text-amber-400">-12 coins</span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-2.5 text-slate-300 flex justify-between">
                <span>10:18 AM — Sarah uploaded research.pdf to room knowledge</span>
                <span className="text-slate-400">Indexed</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Sidebar Panel */}
      <div className="hidden xl:flex w-80 flex-col border-l border-slate-800 bg-slate-950 p-4 overflow-y-auto space-y-5 light:border-slate-200 light:bg-slate-50">
        {/* Room Participants */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-white light:text-slate-900">Room Participants</span>
            <span className="font-mono text-slate-400">{room.participants.length} / 10</span>
          </div>

          <div className="space-y-2">
            {room.participants.map((p) => (
              <div key={p.userId} className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-slate-900/60 transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className={`relative flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white ${p.avatarBg}`}>
                    {p.initials}
                    {p.isOnline && (
                      <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-slate-950 bg-emerald-500" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-200 light:text-slate-800">{p.name}</p>
                    <p className="text-[10px] text-slate-500 capitalize">{p.role}</p>
                  </div>
                </div>
                {p.role === 'owner' && <Crown className="h-3.5 w-3.5 text-amber-400" />}
              </div>
            ))}
          </div>

          <button
            onClick={onOpenInvite}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white light:border-slate-200 light:bg-white light:text-slate-700 transition-colors"
          >
            <UserPlus className="h-3.5 w-3.5 text-blue-400" />
            <span>Invite Members</span>
          </button>
        </div>

        {/* Available AI Tools */}
        <div className="space-y-2.5 pt-4 border-t border-slate-800 light:border-slate-200">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-white light:text-slate-900">Available AI Tools</span>
            <span className="text-[11px] text-slate-400 font-mono">{toolsList.length} tools</span>
          </div>

          <div className="space-y-1.5">
            {toolsList.map((t) => {
              const Icon = t.icon;
              const isEnabled = activeTools.includes(t.name);
              return (
                <div
                  key={t.name}
                  className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/50 p-2 light:border-slate-200 light:bg-white"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded bg-slate-800 text-blue-400 light:bg-slate-100">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-200 light:text-slate-800">{t.name}</p>
                      <p className="text-[10px] text-slate-500">{t.desc}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleTool(t.name)}
                    className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      isEnabled
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-700 text-slate-400 hover:text-white light:border-slate-300 light:text-slate-600'
                    }`}
                  >
                    {isEnabled ? 'Active' : '+ Add'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Risk Management / Approvals */}
        <div className="space-y-2.5 pt-4 border-t border-slate-800 light:border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-rose-400" />
              <span className="text-xs font-semibold text-white light:text-slate-900">Risk Management</span>
              <span className="rounded bg-rose-500/20 px-1 py-0.2 text-[9px] font-bold text-rose-300">Admin</span>
            </div>
          </div>

          {pendingRisks.length > 0 && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-2 text-xs text-rose-300 light:bg-rose-50 light:text-rose-800">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                <span>{pendingRisks.length} pending approvals</span>
              </div>
              <p className="text-[10px] text-rose-400/80 mt-0.5">AI models requested permissions for source changes.</p>
            </div>
          )}

          <div className="space-y-1.5">
            {risks.slice(0, 2).map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-xs space-y-1 light:border-slate-200 light:bg-white"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-200 light:text-slate-800 truncate">{r.title}</span>
                  <span
                    className={`rounded px-1.5 py-0.2 text-[9px] font-bold uppercase ${
                      r.severity === 'high' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {r.severity}
                  </span>
                </div>
                {r.status === 'pending' && (
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-800">
                    <button
                      onClick={() => onApproveRisk(r.id)}
                      className="flex-1 rounded bg-emerald-600 py-1 text-[10px] font-semibold text-white hover:bg-emerald-500"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => onRejectRisk(r.id)}
                      className="flex-1 rounded bg-slate-800 py-1 text-[10px] font-semibold text-slate-300 hover:bg-slate-700"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Coin Budget */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2 light:border-slate-200 light:bg-white">
          <div className="flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-1.5 text-amber-400">
              <Coins className="h-3.5 w-3.5" />
              <span>Coin Manager</span>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Room Budget</span>
              <span className="font-mono text-slate-200 light:text-slate-800">{room.budget.used} / {room.budget.total} coins</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800 light:bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-500"
                style={{ width: `${Math.min(100, (room.budget.used / room.budget.total) * 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800 light:border-slate-200">
            <span className="text-slate-400">Your Balance</span>
            <span className="font-mono font-bold text-amber-400">{coinBalance} coins</span>
          </div>
        </div>
      </div>

      {/* File Attachment Modal */}
      {showFileAttachModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl light:border-slate-200 light:bg-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
              <h3 className="text-sm font-bold text-white light:text-slate-900">Attach Workspace Document</h3>
              <button onClick={() => setShowFileAttachModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="my-4 max-h-60 overflow-y-auto space-y-2">
              {files.map((file) => {
                const isSelected = selectedAttachments.some((f) => f.id === file.id);
                return (
                  <button
                    key={file.id}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedAttachments((prev) => prev.filter((f) => f.id !== file.id));
                      } else {
                        setSelectedAttachments((prev) => [...prev, file]);
                      }
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-xs transition-colors ${
                      isSelected
                        ? 'border-blue-500 bg-blue-600/15 text-blue-300'
                        : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 light:border-slate-200 light:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-blue-400" />
                      <div className="text-left">
                        <p className="font-medium">{file.name}</p>
                        <p className="text-[10px] text-slate-500">{file.sizeFormatted} · {file.folder}</p>
                      </div>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-blue-400" />}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setShowFileAttachModal(false)}
              className="w-full rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Confirm Attachments ({selectedAttachments.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
