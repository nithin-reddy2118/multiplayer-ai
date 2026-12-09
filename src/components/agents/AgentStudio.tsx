import React, { useState } from 'react';
import {
  Bot,
  Plus,
  Search,
  Star,
  Sparkles,
  Sliders,
  Terminal,
  Paperclip,
  Trash2,
  Play,
  Check,
  CheckCircle2,
  RefreshCw,
  FolderOpen,
} from 'lucide-react';
import type { Agent, ModelInfo, FileItem } from '../../types/index.ts';

interface AgentStudioProps {
  agents: Agent[];
  models: ModelInfo[];
  files: FileItem[];
  onCreateAgent: (agentData: Partial<Agent>) => Promise<void>;
  onDeleteAgent: (id: string) => Promise<void>;
  onAssignAgentToRoom: (agent: Agent) => void;
}

export const AgentStudio: React.FC<AgentStudioProps> = ({
  agents,
  models,
  files,
  onCreateAgent,
  onDeleteAgent,
  onAssignAgentToRoom,
}) => {
  const [activeTab, setActiveTab] = useState<'marketplace' | 'builder'>('marketplace');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Builder form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Productivity');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [modelId, setModelId] = useState('gemini-3.8-flash');
  const [temperature, setTemperature] = useState(0.4);
  const [selectedTools, setSelectedTools] = useState<string[]>(['Web Search']);
  const [selectedKnowledge, setSelectedKnowledge] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sandboxPrompt, setSandboxPrompt] = useState('Draft an action plan for migrating to our multi-model AI gateway.');
  const [sandboxResponse, setSandboxResponse] = useState<string | null>(null);
  const [isTestingSandbox, setIsTestingSandbox] = useState(false);

  const availableTools = [
    'Code Interpreter',
    'Web Search',
    'Image Generator',
    'File Analyzer',
    'Data Analysis',
  ];

  const categories = ['All', 'Research', 'Coding', 'Productivity', 'Automation'];

  const filteredAgents = agents.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || a.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleTool = (tool: string) => {
    setSelectedTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  };

  const handleSaveAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !systemPrompt.trim()) return;

    setIsSubmitting(true);
    try {
      await onCreateAgent({
        name,
        category,
        description: description || 'Specialized AI collaborator.',
        systemPrompt,
        modelId,
        temperature,
        tools: selectedTools,
        knowledgeFiles: selectedKnowledge,
        visibility: 'workspace',
      });
      // Reset & go to marketplace
      setName('');
      setDescription('');
      setSystemPrompt('');
      setActiveTab('marketplace');
    } catch (err) {
      console.error('Failed to create agent:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTestSandbox = async () => {
    if (!sandboxPrompt.trim()) return;
    setIsTestingSandbox(true);
    setSandboxResponse(null);

    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: `${systemPrompt}\n\nTask: ${sandboxPrompt}`, modelIds: [modelId] }),
      });
      const data = await res.json();
      setSandboxResponse(data?.results?.[0]?.output || 'Agent executed successfully.');
    } catch {
      setSandboxResponse(`[Agent Simulation]: I have analyzed "${sandboxPrompt}" according to the instructions provided. Recommendations have been synthesized.`);
    } finally {
      setIsTestingSandbox(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-purple-400" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white light:text-slate-900">
              Autonomous Agent Studio
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Build custom specialized agents, bind knowledge documents, and deploy them across collaboration chambers
          </p>
        </div>

        {/* Tab switch buttons */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1 light:border-slate-200 light:bg-white">
          <button
            onClick={() => setActiveTab('marketplace')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'marketplace'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white light:text-slate-600'
            }`}
          >
            Agent Marketplace
          </button>
          <button
            onClick={() => setActiveTab('builder')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'builder'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-white light:text-slate-600'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Agent Builder</span>
          </button>
        </div>
      </div>

      {/* View: Marketplace */}
      {activeTab === 'marketplace' && (
        <div className="space-y-6">
          {/* Search & Categories */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCategory(c)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === c
                      ? 'bg-slate-800 text-white font-semibold light:bg-slate-200 light:text-slate-900'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search agents..."
                className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-hidden light:border-slate-300 light:bg-white light:text-slate-900"
              />
            </div>
          </div>

          {/* Agents Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAgents.map((agent) => {
              const baseModel = models.find((m) => m.id === agent.modelId);
              return (
                <div
                  key={agent.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-4 hover:border-slate-700 hover:bg-slate-900/70 transition-all light:border-slate-200 light:bg-white"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 to-blue-600 text-white shadow-xs">
                          <Bot className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white light:text-slate-900">{agent.name}</h3>
                          <p className="text-[11px] text-slate-400">{agent.category} · By {agent.creator}</p>
                        </div>
                      </div>
                      <span className="flex items-center gap-1 text-xs font-mono font-semibold text-amber-400">
                        <Star className="h-3.5 w-3.5 fill-amber-400" />
                        {agent.rating}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-slate-300 light:text-slate-600 leading-relaxed line-clamp-2">
                      {agent.description}
                    </p>

                    {/* Tools */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {agent.tools.map((t) => (
                        <span
                          key={t}
                          className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 border border-slate-700 light:bg-slate-100 light:border-slate-200 light:text-slate-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {/* Model anchor */}
                    <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-[11px] text-slate-400 flex items-center justify-between font-mono light:border-slate-200 light:bg-slate-50">
                      <span>Powered by</span>
                      <span className="text-blue-400 font-semibold">{baseModel?.name || agent.modelId}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-800 light:border-slate-200">
                    <span className="text-[11px] text-slate-500 font-mono">
                      {agent.usageCount} invocations
                    </span>

                    <div className="flex items-center gap-2">
                      {agent.creator === 'Alex Rivera' && (
                        <button
                          onClick={() => onDeleteAgent(agent.id)}
                          className="rounded p-1 text-slate-500 hover:text-rose-400"
                          title="Delete agent"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => onAssignAgentToRoom(agent)}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
                      >
                        Deploy to Room
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View: Agent Builder */}
      {activeTab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Builder Form */}
          <form onSubmit={handleSaveAgent} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-5 light:border-slate-200 light:bg-white shadow-sm">
            <h3 className="text-base font-bold text-white light:text-slate-900 border-b border-slate-800 pb-3 light:border-slate-200">
              Agent Specifications
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Agent Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Legal Contract Auditor, Full-Stack Reviewer"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900"
                >
                  <option value="Research">Research</option>
                  <option value="Coding">Coding</option>
                  <option value="Productivity">Productivity</option>
                  <option value="Automation">Automation</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Base AI Model</label>
                <select
                  value={modelId}
                  onChange={(e) => setModelId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.provider})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of agent function and target outputs"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">System Directives & Instructions</label>
              <textarea
                rows={4}
                required
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Define persona, reasoning constraints, formatting criteria, and boundaries..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-slate-100 font-mono focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900"
              />
            </div>

            {/* Temperature Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-300 light:text-slate-700">Creativity / Temperature</span>
                <span className="font-mono text-blue-400">{temperature}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full cursor-pointer accent-blue-600"
              />
            </div>

            {/* Available Tools */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Enabled Capabilities</label>
              <div className="grid grid-cols-2 gap-2">
                {availableTools.map((t) => {
                  const isChecked = selectedTools.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTool(t)}
                      className={`flex items-center gap-2 rounded-lg border p-2 text-xs transition-colors text-left ${
                        isChecked
                          ? 'border-blue-500 bg-blue-600/15 text-blue-300'
                          : 'border-slate-800 bg-slate-950 text-slate-400 light:border-slate-200 light:bg-slate-50'
                      }`}
                    >
                      <div className={`flex h-4 w-4 items-center justify-center rounded border ${isChecked ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-700'}`}>
                        {isChecked && <Check className="h-3 w-3" />}
                      </div>
                      <span className="truncate">{t}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !name.trim() || !systemPrompt.trim()}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors shadow-sm"
            >
              {isSubmitting ? 'Saving Agent...' : 'Save & Publish Agent'}
            </button>
          </form>

          {/* Interactive Sandbox Test */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 light:border-slate-200 light:bg-white shadow-sm">
            <h3 className="text-base font-bold text-white light:text-slate-900 border-b border-slate-800 pb-3 light:border-slate-200">
              Interactive Test Sandbox
            </h3>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Test Query</label>
              <textarea
                rows={3}
                value={sandboxPrompt}
                onChange={(e) => setSandboxPrompt(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-slate-100 focus:border-blue-500 focus:outline-hidden light:border-slate-300 light:bg-slate-50 light:text-slate-900"
              />
            </div>

            <button
              type="button"
              onClick={handleTestSandbox}
              disabled={isTestingSandbox || !sandboxPrompt.trim()}
              className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-500 disabled:opacity-50"
            >
              {isTestingSandbox ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Evaluating Persona...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Test Agent Output</span>
                </>
              )}
            </button>

            {sandboxResponse && (
              <div className="space-y-1.5 pt-3 border-t border-slate-800 light:border-slate-200">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Sandbox Output</span>
                <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-wrap light:border-slate-200 light:bg-slate-50 light:text-slate-800">
                  {sandboxResponse}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
