import React, { useState } from 'react';
import { Network, X, Lock, CheckCircle } from 'lucide-react';
import type { ProviderConnection } from '../../types/index.ts';

interface AddProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCustomProvider: (data: {
    name: string;
    baseUrl: string;
    apiFormat?: string;
    apiKey?: string;
    modelsAvailable?: number;
  }) => Promise<void>;
}

export const AddProviderModal: React.FC<AddProviderModalProps> = ({
  isOpen,
  onClose,
  onAddCustomProvider,
}) => {
  const [name, setName] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [apiFormat, setApiFormat] = useState('openai_compatible');
  const [apiKey, setApiKey] = useState('');
  const [modelsCount, setModelsCount] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !baseUrl.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddCustomProvider({
        name,
        baseUrl: baseUrl.trim(),
        apiFormat,
        apiKey: apiKey.trim(),
        modelsAvailable: modelsCount,
      });
      setName('');
      setBaseUrl('');
      setApiKey('');
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4 light:border-slate-300 light:bg-white"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5 text-blue-400" />
            <h3 className="text-base font-bold text-white light:text-slate-900">
              Connect Custom AI Provider
            </h3>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Provider Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Local vLLM Cluster, RunPod Endpoint, Azure Private AI"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300 light:text-slate-700">API Base URL</label>
          <input
            type="url"
            required
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://api.example.com/v1"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs font-mono text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 light:text-slate-700">API Format</label>
            <select
              value={apiFormat}
              onChange={(e) => setApiFormat(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
            >
              <option value="openai_compatible">OpenAI-Compatible (/chat/completions)</option>
              <option value="anthropic">Anthropic Messages Format</option>
              <option value="ollama">Ollama Format (/api/generate)</option>
              <option value="custom">Generic REST JSON</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Models Available</label>
            <input
              type="number"
              min="1"
              value={modelsCount}
              onChange={(e) => setModelsCount(parseInt(e.target.value) || 1)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300 light:text-slate-700">
            API Key / Token (Optional for local/air-gapped)
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs font-mono text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-800 light:border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !name.trim() || !baseUrl.trim()}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {isSubmitting ? 'Validating...' : 'Register Provider'}
          </button>
        </div>
      </form>
    </div>
  );
};
