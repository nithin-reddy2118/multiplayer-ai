import React, { useState } from 'react';
import {
  PlusCircle,
  X,
  Sparkles,
  Cpu,
  DollarSign,
  Check,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import type { ModelInfo, ProviderConnection } from '../../types/index.ts';

interface AddModelModalProps {
  isOpen: boolean;
  onClose: () => void;
  providers: ProviderConnection[];
  onAddModel: (modelData: Partial<ModelInfo>) => Promise<void>;
}

export const AddModelModal: React.FC<AddModelModalProps> = ({
  isOpen,
  onClose,
  providers,
  onAddModel,
}) => {
  const [name, setName] = useState('');
  const [providerKey, setProviderKey] = useState(providers[0]?.providerKey || 'openai');
  const [modelIdentifier, setModelIdentifier] = useState('');
  const [category, setCategory] = useState<ModelInfo['category']>('General AI');
  const [description, setDescription] = useState('');
  const [contextWindow, setContextWindow] = useState('128k tokens');
  const [isFree, setIsFree] = useState(false);
  const [freeTierEligibility, setFreeTierEligibility] = useState('');
  const [inputCost, setInputCost] = useState(0.001);
  const [outputCost, setOutputCost] = useState(0.003);
  const [selectedCapabilities, setSelectedCapabilities] = useState<string[]>([
    'Coding',
    'Reasoning',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const availableCapabilities = [
    'Reasoning',
    'Coding',
    'Multimodal',
    'Fast Latency',
    'Search Grounding',
    'Function Calling',
    'Vision Analysis',
    'Open Weights',
  ];

  const categories: ModelInfo['category'][] = [
    'General AI',
    'Coding',
    'Reasoning',
    'Research',
    'Image generation',
    'Audio & Voice',
    'Productivity',
    'Automation',
    'Open-source models',
  ];

  const toggleCapability = (cap: string) => {
    setSelectedCapabilities((prev) =>
      prev.includes(cap) ? prev.filter((c) => c !== cap) : [...prev, cap]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !modelIdentifier.trim()) return;

    setIsSubmitting(true);
    const chosenProvider = providers.find((p) => p.providerKey === providerKey);

    try {
      await onAddModel({
        name,
        provider: chosenProvider?.name || 'Custom Provider',
        providerKey,
        modelIdentifier: modelIdentifier.trim(),
        category,
        description: description || 'Custom AI model configured in MULTIPLAYER AI.',
        contextWindow,
        isFree,
        freeTierEligibility: isFree ? freeTierEligibility || 'Free Developer Tier' : undefined,
        costPer1kTokens: isFree ? { input: 0, output: 0 } : { input: Number(inputCost), output: Number(outputCost) },
        capabilities: selectedCapabilities,
        inputTypes: ['Text', 'Code'],
        outputTypes: ['Text', 'Code'],
      });
      // Reset form
      setName('');
      setModelIdentifier('');
      setDescription('');
      onClose();
    } catch (err) {
      console.error('Failed to add model:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto light:border-slate-300 light:bg-white"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-blue-400" />
            <h3 className="text-base font-bold text-white light:text-slate-900">
              Add AI Model to Workspace
            </h3>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Model Display Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Claude 3.7 Sonnet, Qwen 2.5 Max"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 light:text-slate-700">API Provider</label>
            <select
              value={providerKey}
              onChange={(e) => setProviderKey(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
            >
              {providers.map((p) => (
                <option key={p.id} value={p.providerKey}>
                  {p.name} {p.freeTierAvailable ? '(Free Tier Available)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 light:text-slate-700">
              API Model Identifier (Slug)
            </label>
            <input
              type="text"
              required
              value={modelIdentifier}
              onChange={(e) => setModelIdentifier(e.target.value)}
              placeholder="e.g. gpt-4o, llama-3.3-70b-versatile"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs font-mono text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
            />
            <p className="text-[10px] text-slate-500">The exact identifier sent in API payloads.</p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Model Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief overview of model architectural strengths..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
          />
        </div>

        {/* Free or Paid Tier Setting */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2 light:border-slate-200 light:bg-slate-50">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-200 light:text-slate-800">
                Free Tier / Zero-Cost Endpoint
              </span>
              <p className="text-[11px] text-slate-400">
                Mark this model as a zero-cost / free-tier developer endpoint
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFree(!isFree)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out ${
                isFree ? 'bg-emerald-600' : 'bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out mt-0.5 ml-0.5 ${
                  isFree ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {isFree ? (
            <input
              type="text"
              value={freeTierEligibility}
              onChange={(e) => setFreeTierEligibility(e.target.value)}
              placeholder="e.g. 15 RPM free developer quota or local zero cost"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-xs text-slate-200 light:border-slate-300 light:bg-white light:text-slate-800"
            />
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
              <div>
                <span className="text-[10px] text-slate-500 block">Input $/1k tokens</span>
                <input
                  type="number"
                  step="0.0001"
                  value={inputCost}
                  onChange={(e) => setInputCost(parseFloat(e.target.value) || 0)}
                  className="w-full rounded border border-slate-700 bg-slate-900 p-1 text-slate-200 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Output $/1k tokens</span>
                <input
                  type="number"
                  step="0.0001"
                  value={outputCost}
                  onChange={(e) => setOutputCost(parseFloat(e.target.value) || 0)}
                  className="w-full rounded border border-slate-700 bg-slate-900 p-1 text-slate-200 light:border-slate-300 light:bg-white light:text-slate-800"
                />
              </div>
            </div>
          )}
        </div>

        {/* Capabilities */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Capabilities</label>
          <div className="flex flex-wrap gap-1.5">
            {availableCapabilities.map((cap) => {
              const active = selectedCapabilities.includes(cap);
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => toggleCapability(cap)}
                  className={`rounded-lg px-2.5 py-1 text-xs transition-colors ${
                    active
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-white light:border-slate-200 light:bg-slate-50 light:text-slate-700'
                  }`}
                >
                  {cap}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 light:border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !name.trim() || !modelIdentifier.trim()}
            className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors shadow-sm"
          >
            {isSubmitting ? 'Registering Model...' : 'Add AI Model'}
          </button>
        </div>
      </form>
    </div>
  );
};
