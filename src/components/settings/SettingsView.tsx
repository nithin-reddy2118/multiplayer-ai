import React, { useState } from 'react';
import {
  Settings,
  User,
  Moon,
  Sun,
  Shield,
  Download,
  Key,
  LogOut,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  Search,
  Lock,
} from 'lucide-react';
import type { User as UserType, ProviderConnection } from '../../types/index.ts';

interface SettingsViewProps {
  currentUser: UserType | null;
  isDark: boolean;
  providers: ProviderConnection[];
  onToggleTheme: () => void;
  onExportZip: () => void;
  onSwitchUser: () => void;
  onConnectProvider: (id: string, data: { apiKey: string; baseUrl?: string; apiFormat?: string }) => Promise<void>;
  onDisconnectProvider: (id: string) => Promise<void>;
  onTestProvider: (id: string) => Promise<{ success: boolean; message?: string; error?: string; latencyMs?: number }>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  isDark,
  providers,
  onToggleTheme,
  onExportZip,
  onSwitchUser,
  onConnectProvider,
  onDisconnectProvider,
  onTestProvider,
}) => {
  const [name, setName] = useState(currentUser?.name || 'Alex Rivera');
  const [email, setEmail] = useState(currentUser?.email || 'alex@multiplayer.ai');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Per-provider API key inputs (held only in React component state until saved to server, never localStorage)
  const [providerFilter, setProviderFilter] = useState('');
  const [keyInputs, setKeyInputs] = useState<Record<string, string>>({});
  const [baseUrlInputs, setBaseUrlInputs] = useState<Record<string, string>>({});
  const [visibleInputs, setVisibleInputs] = useState<Record<string, boolean>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { type: 'success' | 'error'; text: string }>>({});

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleSaveProviderKey = async (prov: ProviderConnection) => {
    const rawKey = (keyInputs[prov.id] || '').trim();
    const baseUrl = (baseUrlInputs[prov.id] ?? prov.baseUrl ?? '').trim();

    if (prov.authType !== 'none_local' && !rawKey) {
      setFeedback((prev) => ({
        ...prev,
        [prov.id]: { type: 'error', text: `Please enter an API key for ${prov.name}.` },
      }));
      return;
    }

    setSavingId(prov.id);
    try {
      await onConnectProvider(prov.id, {
        apiKey: rawKey,
        baseUrl: baseUrl || undefined,
      });
      setKeyInputs((prev) => ({ ...prev, [prov.id]: '' }));
      setVisibleInputs((prev) => ({ ...prev, [prov.id]: false }));
      setFeedback((prev) => ({
        ...prev,
        [prov.id]: {
          type: 'success',
          text:
            prov.authType === 'none_local'
              ? 'Endpoint saved on server. Click Test Key to verify connection.'
              : 'API key saved securely on server. Click Test Key to verify.',
        },
      }));
    } catch (err: any) {
      setFeedback((prev) => ({
        ...prev,
        [prov.id]: { type: 'error', text: err.message || 'Failed to save key.' },
      }));
    } finally {
      setSavingId(null);
    }
  };

  const handleTestProviderKey = async (prov: ProviderConnection) => {
    setTestingId(prov.id);
    try {
      const res = await onTestProvider(prov.id);
      setFeedback((prev) => ({
        ...prev,
        [prov.id]: {
          type: res.success ? 'success' : 'error',
          text: res.success
            ? res.message || `Verified ${prov.name} API key.`
            : res.error || `Verification failed for ${prov.name}.`,
        },
      }));
    } catch (err: any) {
      setFeedback((prev) => ({
        ...prev,
        [prov.id]: { type: 'error', text: err.message || 'Verification failed.' },
      }));
    } finally {
      setTestingId(null);
    }
  };

  const handleRemoveProviderKey = async (prov: ProviderConnection) => {
    setRemovingId(prov.id);
    try {
      await onDisconnectProvider(prov.id);
      setKeyInputs((prev) => ({ ...prev, [prov.id]: '' }));
      setFeedback((prev) => ({
        ...prev,
        [prov.id]: {
          type: 'success',
          text:
            prov.keySource === 'env'
              ? `Custom key cleared (${prov.envVarName} from server .env remains active).`
              : `Removed API key for ${prov.name}.`,
        },
      }));
    } catch (err: any) {
      setFeedback((prev) => ({
        ...prev,
        [prov.id]: { type: 'error', text: err.message || 'Failed to remove key.' },
      }));
    } finally {
      setRemovingId(null);
    }
  };

  const getStatusBadge = (p: ProviderConnection) => {
    if (p.connected && p.verified) {
      return {
        label: 'Verified',
        cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
        Icon: CheckCircle2,
      };
    }
    if (p.lastTested?.startsWith('Verification failed')) {
      return {
        label: 'Verification Failed',
        cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
        Icon: AlertCircle,
      };
    }
    if (p.connected && p.keySource === 'env') {
      return {
        label: 'Configured (.env)',
        cls: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
        Icon: CheckCircle2,
      };
    }
    if (p.connected && p.keySource === 'custom') {
      return {
        label: 'Key Saved',
        cls: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
        Icon: Key,
      };
    }
    if (p.connected && p.keySource === 'local') {
      return {
        label: 'Local Endpoint',
        cls: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
        Icon: CheckCircle2,
      };
    }
    return {
      label: 'Not Connected',
      cls: 'bg-slate-800 text-slate-400 border-slate-700 light:bg-slate-100 light:text-slate-600 light:border-slate-300',
      Icon: XCircle,
    };
  };

  const filteredProviders = providers.filter(
    (p) =>
      p.name.toLowerCase().includes(providerFilter.toLowerCase()) ||
      p.providerKey.toLowerCase().includes(providerFilter.toLowerCase()) ||
      (p.envVarName || '').toLowerCase().includes(providerFilter.toLowerCase())
  );

  const connectedCount = providers.filter((p) => p.connected).length;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-blue-400" />
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white light:text-slate-900">
            Workspace Settings & Security
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          Manage your personal profile, provider API keys, interface preferences, and project export
        </p>
      </div>

      {savedSuccess && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-400 flex items-center gap-2">
          <Check className="h-4 w-4" />
          <span>Profile updated successfully.</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 light:border-slate-200 light:bg-white shadow-sm">
        <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2">
          <User className="h-4 w-4 text-blue-400" />
          <span>Profile Information</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
        >
          Save Changes
        </button>
      </form>

      {/* Dedicated API Key Management Section */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-5 light:border-slate-200 light:bg-white shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2">
              <Key className="h-4 w-4 text-emerald-400" />
              <span>API Key Management</span>
              <span className="rounded-full bg-slate-800 border border-slate-700 px-2 py-0.5 text-[10px] font-mono text-slate-300 light:bg-slate-100 light:border-slate-300 light:text-slate-700">
                {connectedCount} / {providers.length} Connected
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Add, update, test, or remove your own API keys for every AI provider. Each provider strictly uses its own configured key.
            </p>
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
              placeholder="Search providers..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
            />
          </div>
        </div>

        <div className="rounded-xl border border-blue-500/25 bg-blue-950/20 p-3 text-xs text-slate-300 flex items-start gap-2.5 light:bg-blue-50 light:text-blue-950 light:border-blue-200">
          <Lock className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <strong className="text-blue-400 light:text-blue-700">Server-Side Key Handling:</strong> Your API keys are stored exclusively on the backend server and never saved in browser storage, exposed in frontend code, or returned in plaintext API responses.
          </div>
        </div>

        <div className="space-y-3">
          {filteredProviders.map((prov) => {
            const badge = getStatusBadge(prov);
            const BadgeIcon = badge.Icon;
            const itemFeedback = feedback[prov.id];
            const isSaving = savingId === prov.id;
            const isTesting = testingId === prov.id;
            const isRemoving = removingId === prov.id;
            const isVisible = Boolean(visibleInputs[prov.id]);
            const keyDraft = keyInputs[prov.id] || '';
            const showBaseUrlField = prov.authType === 'none_local' || prov.isCustom || prov.providerKey === 'azure';

            return (
              <div
                key={prov.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3 light:border-slate-200 light:bg-slate-50"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white light:text-slate-900">{prov.name}</span>
                      {prov.envVarName && (
                        <code className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 border border-slate-700 light:bg-white light:border-slate-300 light:text-slate-700">
                          {prov.envVarName}
                        </code>
                      )}
                      {prov.signupUrl && (
                        <a
                          href={prov.signupUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline"
                        >
                          <span>Get Key</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                    <p className="text-[11px] font-mono text-slate-400">
                      Status: <span className="text-slate-300 light:text-slate-700">{prov.apiKeyMasked || 'No key configured'}</span>
                      {prov.lastTested ? ` · ${prov.lastTested}` : ''}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                  >
                    <BadgeIcon className="h-3 w-3" />
                    <span>{badge.label}</span>
                  </span>
                </div>

                {/* Key / Endpoint Input Row */}
                <div className="flex flex-col sm:flex-row gap-2">
                  {prov.authType !== 'none_local' && (
                    <div className="relative flex-1">
                      <input
                        type={isVisible ? 'text' : 'password'}
                        value={keyDraft}
                        onChange={(e) => setKeyInputs((prev) => ({ ...prev, [prov.id]: e.target.value }))}
                        placeholder={
                          prov.connected
                            ? `Enter new ${prov.name} API key to replace...`
                            : `Paste your ${prov.name} API key...`
                        }
                        autoComplete="off"
                        className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-3 pr-9 py-2 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-white light:text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => setVisibleInputs((prev) => ({ ...prev, [prov.id]: !prev[prov.id] }))}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-200 light:hover:text-slate-700"
                        title={isVisible ? 'Hide input' : 'Show unsaved input'}
                      >
                        {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  )}

                  {showBaseUrlField && (
                    <input
                      type="text"
                      value={baseUrlInputs[prov.id] ?? prov.baseUrl ?? ''}
                      onChange={(e) => setBaseUrlInputs((prev) => ({ ...prev, [prov.id]: e.target.value }))}
                      placeholder={prov.baseUrl || 'https://api.example.com/v1'}
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-white light:text-slate-900"
                    />
                  )}

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSaveProviderKey(prov)}
                      disabled={isSaving}
                      className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"
                    >
                      {isSaving
                        ? 'Saving...'
                        : prov.authType === 'none_local'
                        ? 'Save URL'
                        : prov.connected
                        ? 'Update Key'
                        : 'Save Key'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTestProviderKey(prov)}
                      disabled={isTesting}
                      className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-50 light:border-slate-300 light:bg-white light:text-slate-800 light:hover:bg-slate-100"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isTesting ? 'animate-spin text-blue-400' : 'text-emerald-400'}`} />
                      <span>{isTesting ? 'Testing...' : 'Test Key'}</span>
                    </button>

                    {prov.connected && prov.keySource === 'custom' && (
                      <button
                        type="button"
                        onClick={() => handleRemoveProviderKey(prov)}
                        disabled={isRemoving}
                        className="flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-950/30 px-2.5 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 disabled:opacity-50"
                        title="Remove saved API key"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="hidden md:inline">{isRemoving ? 'Removing...' : 'Remove'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {itemFeedback && (
                  <div
                    className={`rounded-lg px-3 py-2 text-[11px] flex items-center gap-2 ${
                      itemFeedback.type === 'success'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/25'
                    }`}
                  >
                    {itemFeedback.type === 'success' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Shield className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{itemFeedback.text}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Appearance Settings */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 light:border-slate-200 light:bg-white shadow-sm">
        <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2">
          <Moon className="h-4 w-4 text-purple-400" />
          <span>Interface Appearance</span>
        </h3>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-200 light:text-slate-800">Theme Mode</p>
            <p className="text-[11px] text-slate-400">Currently using {isDark ? 'Dark Mode (Default)' : 'Light Mode'}</p>
          </div>
          <button
            onClick={onToggleTheme}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 light:border-slate-300 light:bg-slate-100 light:text-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-400" />}
            <span>Switch to {isDark ? 'Light' : 'Dark'} Mode</span>
          </button>
        </div>
      </div>

      {/* Project Export */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 light:border-slate-200 light:bg-white shadow-sm">
        <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2">
          <Download className="h-4 w-4 text-emerald-400" />
          <span>Source Code & Project Export</span>
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Export the entire source code archive including Express backend, persistent schemas, React components, and documentation as a standalone `.zip` package.
        </p>

        <button
          onClick={onExportZip}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 shadow-sm"
        >
          <Download className="h-4 w-4" />
          <span>Download Complete Project (.ZIP)</span>
        </button>
      </div>

      {/* Switch Account / Logout */}
      <div className="flex justify-between items-center pt-4 border-t border-slate-800 light:border-slate-200">
        <button
          onClick={onSwitchUser}
          className="flex items-center gap-2 text-xs text-slate-400 hover:text-white"
        >
          <User className="h-4 w-4" />
          <span>Switch Demo Account</span>
        </button>

        <button
          onClick={onSwitchUser}
          className="flex items-center gap-1.5 text-xs text-rose-400 hover:underline"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
