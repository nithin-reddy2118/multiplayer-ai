import React, { useState } from 'react';
import {
  Scale,
  Zap,
  Play,
  Download,
  Copy,
  Check,
  Star,
  RefreshCw,
  Plus,
  X,
  Sparkles,
  BarChart3,
  Clock,
  DollarSign,
} from 'lucide-react';
import type { ModelInfo } from '../../types/index.ts';

interface ComparisonLabProps {
  models: ModelInfo[];
  defaultModelIds?: string[];
}

export const ComparisonLab: React.FC<ComparisonLabProps> = ({
  models,
  defaultModelIds = ['gemini-3.8-flash', 'claude-3-5-sonnet', 'gpt-4o'],
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(defaultModelIds);
  const [prompt, setPrompt] = useState(
    'Compare monolithic versus event-driven microservices architecture. Provide 3 specific criteria (latency, failure domain, developer ergonomics) and 1 code snippet demonstrating asynchronous message publishing.'
  );
  const [isRunning, setIsRunning] = useState(false);
  const [executionMode, setExecutionMode] = useState<'real' | 'demo'>('real');
  const [results, setResults] = useState<any[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const presets = [
    {
      title: 'Distributed Architecture',
      prompt:
        'Compare monolithic versus event-driven microservices architecture. Provide 3 specific criteria (latency, failure domain, developer ergonomics) and 1 code snippet demonstrating asynchronous message publishing.',
    },
    {
      title: 'Algorithm & STEM Reasoning',
      prompt:
        'Solve the Two-Sum problem in TypeScript with O(N) time and O(N) space. Explain the invariant proof and identify edge cases (duplicates, negative integers).',
    },
    {
      title: 'Executive Strategic Memo',
      prompt:
        'Draft an executive memo outlining our transition to hybrid multi-model AI infrastructure to minimize reliance on a single provider and enforce strict enterprise data boundaries.',
    },
  ];

  const handleToggleModel = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 2) return; // Keep at least 2
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      if (selectedIds.length >= 4) return; // Max 4 for side-by-side viewport integrity
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleRunComparison = async () => {
    if (!prompt.trim() || isRunning) return;
    setIsRunning(true);
    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, modelIds: selectedIds, executionMode }),
      });
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      console.error('Failed to run comparison:', err);
    } finally {
      setIsRunning(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const exportReportMarkdown = () => {
    if (results.length === 0) return;
    let md = `# MULTIPLAYER AI — Model Comparison Report\nDate: ${new Date().toLocaleString()}\nPrompt: "${prompt}"\n\n`;
    results.forEach((r) => {
      md += `## ${r.modelName} (${r.provider})\n`;
      md += `- Latency: ${r.latencyMs}ms\n`;
      md += `- Output Speed: ${r.tokensPerSec} tokens/sec\n`;
      md += `- Token Count: ${r.tokenCount} tokens\n`;
      md += `- Est. Cost: $${r.estimatedCost}\n\n`;
      md += `### Response:\n${r.output}\n\n---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `model-comparison-report-${Date.now()}.md`;
    a.click();
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-indigo-400" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white light:text-slate-900">
              Model Comparison Lab
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Send one prompt to 2–4 models simultaneously and benchmark latency, velocity, and output quality side by side
          </p>
        </div>

        {results.length > 0 && (
          <button
            onClick={exportReportMarkdown}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500 hover:text-white transition-colors light:border-slate-300 light:bg-white light:text-slate-800"
          >
            <Download className="h-3.5 w-3.5 text-blue-400" />
            <span>Export Report (.md)</span>
          </button>
        )}
      </div>

      {/* Model Selection Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 space-y-3 light:border-slate-200 light:bg-white">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300 light:text-slate-700">
            Select 2 to 4 Models for Comparison (Active: {selectedIds.length}/4)
          </span>
          <span className="text-slate-500 font-mono text-[11px]">Side-by-side matrix view</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {models.map((m) => {
            const isSelected = selectedIds.includes(m.id);
            return (
              <button
                key={m.id}
                onClick={() => handleToggleModel(m.id)}
                className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors ${
                  isSelected
                    ? 'border-blue-500 bg-blue-600/15 text-blue-300 font-semibold shadow-xs'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-white light:border-slate-200 light:bg-slate-50 light:text-slate-600'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${isSelected ? 'bg-blue-400' : 'bg-slate-600'}`} />
                <span>{m.name}</span>
                <span className="text-[10px] text-slate-500">({m.provider})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompt Composer & Presets */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-4 light:border-slate-200 light:bg-white">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Evaluation Prompt</label>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Presets:</span>
            {presets.map((p) => (
              <button
                key={p.title}
                onClick={() => setPrompt(p.prompt)}
                className="text-[11px] text-blue-400 hover:underline"
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter a prompt to run concurrently against all selected models..."
          className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900 leading-relaxed font-sans"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-slate-500">
              {prompt.split(/\s+/).filter(Boolean).length} words · Concurrent fanout
            </span>

            {/* Real vs Demo Toggle */}
            <div className="flex items-center rounded-lg border border-slate-800 bg-slate-950 p-0.5 light:border-slate-300 light:bg-slate-100">
              <button
                type="button"
                onClick={() => setExecutionMode('real')}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  executionMode === 'real'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 light:text-slate-600'
                }`}
              >
                <Zap className="h-3 w-3" />
                <span>REAL API</span>
              </button>
              <button
                type="button"
                onClick={() => setExecutionMode('demo')}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  executionMode === 'demo'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 light:text-slate-600'
                }`}
              >
                <span>DEMO MODE</span>
              </button>
            </div>
          </div>

          <button
            onClick={handleRunComparison}
            disabled={isRunning || !prompt.trim()}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors shadow-md shadow-blue-600/20"
          >
            {isRunning ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Benchmarking Selected Models...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Execute Benchmark ({executionMode === 'real' ? 'Live API' : 'Simulated'})</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Comparison Grid */}
      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-200 light:text-slate-800">
              Benchmark Outputs ({results.length} models evaluated)
            </span>
            <span className="font-mono text-[11px]">All measurements calculated at runtime</span>
          </div>

          <div
            className={`grid gap-4 ${
              results.length === 2
                ? 'grid-cols-1 lg:grid-cols-2'
                : results.length === 3
                ? 'grid-cols-1 lg:grid-cols-3'
                : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
            }`}
          >
            {results.map((r) => {
              const modelData = models.find((m) => m.id === r.modelId);
              return (
                <div
                  key={r.modelId}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3 light:border-slate-200 light:bg-white shadow-sm"
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 light:border-slate-200">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white ${modelData?.avatarBg || 'bg-slate-700'}`}>
                          {r.provider[0]}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white light:text-slate-900">{r.modelName}</h4>
                          <p className="text-[10px] text-slate-400">{r.provider}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleCopy(r.modelId, r.output)}
                        className="rounded p-1 text-slate-400 hover:text-white hover:bg-slate-800"
                        title="Copy answer"
                      >
                        {copiedId === r.modelId ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>

                    {/* Metrics Bar */}
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-950/80 p-2 text-center font-mono text-[10px] border border-slate-800 light:border-slate-200 light:bg-slate-50">
                      <div>
                        <span className="text-slate-500 block">Latency</span>
                        <span className="text-white light:text-slate-900 font-semibold">{r.latencyMs}ms</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Speed</span>
                        <span className="text-emerald-400 font-semibold">{r.tokensPerSec} t/s</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Est. Cost</span>
                        <span className="text-amber-400 font-semibold">${r.estimatedCost}</span>
                      </div>
                    </div>

                    {/* Output Text */}
                    <div className="max-h-96 overflow-y-auto rounded-xl border border-slate-800/80 bg-slate-950/40 p-3 text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-wrap light:border-slate-200 light:bg-slate-50 light:text-slate-800">
                      {r.output}
                    </div>
                  </div>

                  {/* Rating footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 light:border-slate-200 text-xs">
                    <span className="text-[11px] text-slate-500 font-mono">
                      {r.isDemo ? 'SIMULATED DEMO' : 'LIVE GENAI'}
                    </span>
                    <div className="flex items-center gap-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="h-3 w-3 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
