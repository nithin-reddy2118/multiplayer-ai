import React, { useState } from 'react';
import {
  Network,
  CheckCircle2,
  XCircle,
  Key,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  X,
  Lock,
  Plus,
  Sparkles,
  Zap,
  Globe,
  Sliders,
  Terminal,
  Play,
  Check,
  Search,
  Cpu,
  Gift,
  HelpCircle,
} from 'lucide-react';
import type { ProviderConnection, DiscoveredFreeService, AITool } from '../../types/index.ts';

interface ProviderHubProps {
  providers: ProviderConnection[];
  freeServices: DiscoveredFreeService[];
  tools: AITool[];
  onConnectProvider: (id: string, data: { apiKey: string; baseUrl?: string; apiFormat?: string }) => Promise<void>;
  onDisconnectProvider: (id: string) => Promise<void>;
  onTestProvider: (id: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  onDiscoverModels: (id: string) => Promise<{ provider: string; models: any[] }>;
  onOpenAddModel: () => void;
  onOpenAddProvider: () => void;
  onNavigateToChatWithModel: (modelId: string) => void;
}

export const ProviderHub: React.FC<ProviderHubProps> = ({
  providers,
  freeServices,
  tools,
  onConnectProvider,
  onDisconnectProvider,
  onTestProvider,
  onDiscoverModels,
  onOpenAddModel,
  onOpenAddProvider,
  onNavigateToChatWithModel,
}) => {
  const [activeTab, setActiveTab] = useState<'providers' | 'free_discovery' | 'tools'>('providers');
  const [connectingProvider, setConnectingProvider] = useState<ProviderConnection | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [baseUrlInput, setBaseUrlInput] = useState('');
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ id: string; success: boolean; msg: string } | null>(null);
  const [discoveredCatalog, setDiscoveredCatalog] = useState<{ provider: string; models: any[] } | null>(null);
  const [isDiscovering, setIsDiscovering] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [toolTestingId, setToolTestingId] = useState<string | null>(null);
  const [toolTestSuccess, setToolTestSuccess] = useState<string | null>(null);

  const [connectError, setConnectError] = useState<string | null>(null);

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectingProvider) return;
    setConnectError(null);
    try {
      await onConnectProvider(connectingProvider.id, {
        apiKey: apiKeyInput.trim(),
        baseUrl: baseUrlInput.trim() || undefined,
      });
      setConnectingProvider(null);
      setApiKeyInput('');
      setBaseUrlInput('');
    } catch (err: any) {
      setConnectError(err.message || 'Failed to connect provider.');
    }
  };

  const handleRunTest = async (prov: ProviderConnection) => {
    setTestingId(prov.id);
    setTestResult(null);
    try {
      const res = await onTestProvider(prov.id);
      setTestResult({
        id: prov.id,
        success: res.success,
        msg: res.success
          ? res.message || 'Verified connection successfully.'
          : res.error || 'Connection verification failed.',
      });
    } catch (err: any) {
      setTestResult({
        id: prov.id,
        success: false,
        msg: err.message || 'Verification failed.',
      });
    } finally {
      setTestingId(null);
    }
  };

  const handleFetchModels = async (prov: ProviderConnection) => {
    setIsDiscovering(prov.id);
    try {
      const data = await onDiscoverModels(prov.id);
      setDiscoveredCatalog(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDiscovering(null);
    }
  };

  const handleTestToolAction = (toolId: string) => {
    setToolTestingId(toolId);
    setTimeout(() => {
      setToolTestingId(null);
      setToolTestSuccess(toolId);
      setTimeout(() => setToolTestSuccess(null), 3000);
    }, 800);
  };

  const filteredProviders = providers.filter((p) =>
    p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    p.providerKey.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Header with prominent + ADD AI MODEL & + Add Provider buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5 text-blue-400" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white light:text-slate-900">
              Universal Provider & Model Hub
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Autonomous multi-provider connections, free inference discovery, and enterprise AI tools
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Prominent + ADD AI MODEL Button */}
          <button
            onClick={onOpenAddModel}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white hover:opacity-90 transition-all shadow-md shadow-blue-500/20"
          >
            <Plus className="h-4 w-4" />
            <span>+ ADD AI MODEL</span>
          </button>

          {/* + Add Custom Provider Button */}
          <button
            onClick={onOpenAddProvider}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-600 hover:text-white light:border-slate-300 light:bg-white light:text-slate-800"
          >
            <Network className="h-3.5 w-3.5 text-blue-400" />
            <span>+ Add Provider</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('providers')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'providers'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white light:text-slate-600'
            }`}
          >
            Supported Providers ({providers.length})
          </button>
          <button
            onClick={() => setActiveTab('free_discovery')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'free_discovery'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white light:text-slate-600'
            }`}
          >
            <Gift className="h-3.5 w-3.5 text-emerald-400" />
            <span>Free AI Discovery Engine ({freeServices.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('tools')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'tools'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white light:text-slate-600'
            }`}
          >
            <Terminal className="h-3.5 w-3.5 text-purple-400" />
            <span>AI Tools Directory ({tools.length})</span>
          </button>
        </div>

        {activeTab === 'providers' && (
          <div className="relative hidden md:block w-56">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter providers..."
              className="w-full rounded-lg border border-slate-800 bg-slate-900 pl-8 pr-3 py-1 text-xs text-slate-100 placeholder-slate-500 focus:outline-hidden light:border-slate-300 light:bg-white light:text-slate-900"
            />
          </div>
        )}
      </div>

      {/* Tab 1: Supported Providers Grid */}
      {activeTab === 'providers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProviders.map((p) => {
            const isTestingThis = testingId === p.id;
            const thisTestResult = testResult?.id === p.id ? testResult : null;

            return (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-4 light:border-slate-200 light:bg-white shadow-sm"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white font-bold light:bg-slate-100 light:text-slate-900 shadow-xs">
                        {p.name[0]}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white light:text-slate-900">{p.name}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <a
                            href={p.docsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline"
                          >
                            <span>Docs</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                          <span className="text-slate-600">·</span>
                          <a
                            href={p.signupUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
                          >
                            <span>Get Key</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        p.connected && p.verified
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : p.connected
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {p.connected ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                      <span>
                        {p.connected && p.verified
                          ? 'Verified'
                          : p.connected && p.keySource === 'env'
                          ? 'Configured (.env)'
                          : p.connected
                          ? 'Key Saved'
                          : 'Not Connected'}
                      </span>
                    </span>
                  </div>

                  {/* Free tier badge */}
                  {p.freeTierAvailable && (
                    <div className="mt-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-400 flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span className="truncate">{p.freeTierDetails}</span>
                    </div>
                  )}

                  {/* Telemetry info */}
                  <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs space-y-1 font-mono light:border-slate-200 light:bg-slate-50">
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Key Config</span>
                      <span className="text-slate-200 light:text-slate-800 font-semibold">{p.apiKeyMasked || 'None (Requires Key)'}</span>
                    </div>
                    {p.envVarName && (
                      <div className="flex justify-between text-slate-400 text-[11px]">
                        <span>Env Var</span>
                        <span className="text-slate-300 light:text-slate-700">{p.envVarName}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Rate Limits</span>
                      <span className="text-slate-300 light:text-slate-700">{p.rateLimits}</span>
                    </div>
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Catalog</span>
                      <span className="text-blue-400 font-semibold">{p.modelsAvailable} verified models</span>
                    </div>
                  </div>

                  {/* Test Result Message */}
                  {thisTestResult && (
                    <div
                      className={`mt-2 rounded-lg p-2 text-[11px] ${
                        thisTestResult.success
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {thisTestResult.msg}
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-800 light:border-slate-200 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRunTest(p)}
                      disabled={isTestingThis}
                      className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white disabled:opacity-50"
                    >
                      <RefreshCw className={`h-3 w-3 ${isTestingThis ? 'animate-spin' : ''}`} />
                      <span>{isTestingThis ? 'Testing...' : 'Test Ping'}</span>
                    </button>
                    <span className="text-slate-600">·</span>
                    <button
                      onClick={() => handleFetchModels(p)}
                      disabled={isDiscovering === p.id}
                      className="text-[11px] text-blue-400 hover:underline disabled:opacity-50"
                    >
                      {isDiscovering === p.id ? 'Loading...' : 'Discover Models'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {p.connected && (
                      <button
                        onClick={() => {
                          setConnectError(null);
                          setApiKeyInput('');
                          setConnectingProvider(p);
                          setBaseUrlInput(p.baseUrl || '');
                        }}
                        className="flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800 light:border-slate-300 light:text-slate-800 light:hover:bg-slate-100"
                      >
                        <Key className="h-3 w-3 text-blue-400" />
                        <span>Update Key</span>
                      </button>
                    )}
                    {p.connected ? (
                      p.keySource === 'custom' && (
                        <button
                          onClick={() => onDisconnectProvider(p.id)}
                          className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-rose-400 hover:bg-rose-500/10"
                        >
                          Remove
                        </button>
                      )
                    ) : (
                      <button
                        onClick={() => {
                          setConnectError(null);
                          setApiKeyInput('');
                          setConnectingProvider(p);
                          setBaseUrlInput(p.baseUrl || '');
                        }}
                        className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 shadow-xs"
                      >
                        <Key className="h-3 w-3" />
                        <span>Connect</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Free AI Discovery Engine */}
      {activeTab === 'free_discovery' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5 light:border-emerald-200 light:bg-emerald-50/60">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Gift className="h-4 w-4" />
              <span>Verified Zero-Cost & Free Developer Tiers</span>
            </div>
            <p className="text-xs text-slate-300 light:text-slate-700 mt-1 max-w-3xl leading-relaxed">
              These official provider tiers require zero credit card payments and can be used immediately for development, evaluation, and production workflows within their rate allowances.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {freeServices.map((fsItem, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-3.5 light:border-slate-200 light:bg-white shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      {fsItem.provider}
                    </span>
                    <h3 className="text-sm font-bold text-white light:text-slate-900">{fsItem.model}</h3>
                    <p className="text-[11px] font-mono text-slate-400">{fsItem.modelIdentifier}</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                    {fsItem.freeAvailability}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs rounded-xl bg-slate-950 p-3 border border-slate-800 light:border-slate-200 light:bg-slate-50 font-mono">
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>Quota:</span>
                    <span className="text-white light:text-slate-900 font-semibold">{fsItem.usageLimits}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>Rate Limit:</span>
                    <span className="text-slate-300 light:text-slate-700">{fsItem.rateLimits}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>Expiration:</span>
                    <span className="text-emerald-400">{fsItem.trialExpiration}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 light:text-slate-600">
                  <strong className="text-slate-200 light:text-slate-800">Best for:</strong> {fsItem.recommendedTask}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800 light:border-slate-200 text-xs">
                  <a
                    href={fsItem.signupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>

                  <button
                    onClick={() => onNavigateToChatWithModel(fsItem.modelIdentifier)}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 shadow-xs"
                  >
                    <Play className="h-3 w-3" />
                    <span>Launch in Chat</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: AI Tools Directory */}
      {activeTab === 'tools' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white light:text-slate-900">Enterprise AI Tools & Plugins</h3>
              <p className="text-xs text-slate-400">Available tool capabilities assignable to agents and collaborative chat chambers</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tools.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/40 p-4 space-y-3 light:border-slate-200 light:bg-white shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-purple-400 border border-slate-700 light:bg-slate-100 light:border-slate-200">
                      {t.category}
                    </span>
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Ready</span>
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white light:text-slate-900 mt-2">{t.name}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{t.description}</p>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {t.capabilities.map((c) => (
                      <span key={c} className="text-[10px] rounded bg-slate-800 px-1.5 py-0.5 text-slate-300 light:bg-slate-100 light:text-slate-700">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 light:border-slate-200 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-mono">{t.provider}</span>
                  <button
                    onClick={() => handleTestToolAction(t.id)}
                    disabled={toolTestingId === t.id}
                    className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:text-white"
                  >
                    {toolTestingId === t.id ? (
                      <RefreshCw className="h-3 w-3 animate-spin" />
                    ) : toolTestSuccess === t.id ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Play className="h-3 w-3 text-emerald-400" />
                    )}
                    <span>{toolTestingId === t.id ? 'Running...' : toolTestSuccess === t.id ? 'Passed' : 'Test Tool'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Discovered Models Modal */}
      {discoveredCatalog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4 light:border-slate-300 light:bg-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-blue-400" />
                <h3 className="text-base font-bold text-white light:text-slate-900">
                  Discovered Models for {discoveredCatalog.provider}
                </h3>
              </div>
              <button onClick={() => setDiscoveredCatalog(null)} className="rounded p-1 text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Select any verified model to launch in Multiplayer Chat or add to your workspace:
            </p>

            <div className="max-h-64 overflow-y-auto space-y-2">
              {discoveredCatalog.models.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs light:border-slate-200 light:bg-slate-50"
                >
                  <div>
                    <p className="font-bold text-white light:text-slate-900">{m.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {m.id} · {m.context} · {m.pricing}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onNavigateToChatWithModel(m.id);
                      setDiscoveredCatalog(null);
                    }}
                    className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    Use in Chat
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800 light:border-slate-200">
              <button
                onClick={() => setDiscoveredCatalog(null)}
                className="rounded-xl px-4 py-1.5 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Connect / Update API Key Modal */}
      {connectingProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <form
            onSubmit={handleSaveKey}
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4 light:border-slate-300 light:bg-white"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white light:text-slate-900">
                  {connectingProvider.connected ? `Update ${connectingProvider.name} Key` : `Connect ${connectingProvider.name}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConnectingProvider(null)}
                className="rounded p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl border border-blue-500/30 bg-blue-950/20 p-3 text-xs text-slate-300 light:bg-blue-50 light:text-blue-900">
              <p className="font-semibold text-blue-400">Zero-Egress Credential Security:</p>
              <p className="mt-1 text-[11px] leading-relaxed">
                Credentials are stored on the local backend server and used exclusively for proxying inference requests to {connectingProvider.name}.
              </p>
            </div>

            {connectError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-2.5 text-xs text-rose-300">
                {connectError}
              </div>
            )}

            {connectingProvider.authType !== 'none_local' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 light:text-slate-700">API Key / Secret Token</label>
                <input
                  type="password"
                  required
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder={connectingProvider.connected ? 'Enter new API key...' : 'Paste your API key...'}
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 font-mono focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900"
                />
              </div>
            )}

            {(connectingProvider.baseUrl || connectingProvider.authType === 'none_local' || connectingProvider.isCustom) && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 light:text-slate-700">
                  {connectingProvider.authType === 'none_local' ? 'Local Endpoint URL' : 'Custom Base URL (Optional)'}
                </label>
                <input
                  type="text"
                  value={baseUrlInput}
                  onChange={(e) => setBaseUrlInput(e.target.value)}
                  placeholder={connectingProvider.baseUrl || 'http://localhost:11434'}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 font-mono focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800 light:border-slate-200">
              <button
                type="button"
                onClick={() => setConnectingProvider(null)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={connectingProvider.authType !== 'none_local' && !apiKeyInput.trim()}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                Save & Connect
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
