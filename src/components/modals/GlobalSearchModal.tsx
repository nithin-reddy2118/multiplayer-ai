import React, { useState, useEffect } from 'react';
import {
  Search,
  X,
  Cpu,
  Bot,
  FileText,
  CheckSquare,
  ArrowRight,
} from 'lucide-react';
import type { ModelInfo, Agent, FileItem, TaskItem } from '../../types/index.ts';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  models: ModelInfo[];
  agents: Agent[];
  files: FileItem[];
  tasks: TaskItem[];
  onSelectAction: (type: 'model' | 'agent' | 'file' | 'task', id: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  models,
  agents,
  files,
  tasks,
  onSelectAction,
}) => {
  const [query, setQuery] = useState('');

  // Keyboard shortcut Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredModels = models.filter((m) =>
    m.name.toLowerCase().includes(query.toLowerCase())
  );
  const filteredAgents = agents.filter((a) =>
    a.name.toLowerCase().includes(query.toLowerCase())
  );
  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase())
  );
  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/75 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden light:border-slate-300 light:bg-white">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-slate-800 light:border-slate-200">
          <Search className="h-5 w-5 text-slate-400 mr-3" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search models, agents, knowledge files, tasks..."
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-hidden light:text-slate-900"
          />
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          {/* Models */}
          {filteredModels.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">AI Models</span>
              {filteredModels.slice(0, 3).map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    onSelectAction('model', m.id);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-lg p-2 text-xs text-left hover:bg-slate-800 transition-colors light:hover:bg-slate-100"
                >
                  <div className="flex items-center gap-2.5">
                    <Cpu className="h-4 w-4 text-blue-400" />
                    <div>
                      <p className="font-semibold text-slate-200 light:text-slate-900">{m.name}</p>
                      <p className="text-[10px] text-slate-400">{m.provider} · {m.category}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3 w-3 text-slate-500" />
                </button>
              ))}
            </div>
          )}

          {/* Agents */}
          {filteredAgents.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Agents</span>
              {filteredAgents.slice(0, 3).map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    onSelectAction('agent', a.id);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-lg p-2 text-xs text-left hover:bg-slate-800 transition-colors light:hover:bg-slate-100"
                >
                  <div className="flex items-center gap-2.5">
                    <Bot className="h-4 w-4 text-purple-400" />
                    <div>
                      <p className="font-semibold text-slate-200 light:text-slate-900">{a.name}</p>
                      <p className="text-[10px] text-slate-400">{a.description}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3 w-3 text-slate-500" />
                </button>
              ))}
            </div>
          )}

          {/* Files */}
          {filteredFiles.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Knowledge Documents</span>
              {filteredFiles.slice(0, 3).map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    onSelectAction('file', f.id);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-lg p-2 text-xs text-left hover:bg-slate-800 transition-colors light:hover:bg-slate-100"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-amber-400" />
                    <div>
                      <p className="font-semibold text-slate-200 light:text-slate-900">{f.name}</p>
                      <p className="text-[10px] text-slate-400">{f.sizeFormatted} · {f.folder}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3 w-3 text-slate-500" />
                </button>
              ))}
            </div>
          )}

          {/* Tasks */}
          {filteredTasks.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tasks</span>
              {filteredTasks.slice(0, 3).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    onSelectAction('task', t.id);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-lg p-2 text-xs text-left hover:bg-slate-800 transition-colors light:hover:bg-slate-100"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckSquare className="h-4 w-4 text-emerald-400" />
                    <p className="font-semibold text-slate-200 light:text-slate-900">{t.title}</p>
                  </div>
                  <ArrowRight className="h-3 w-3 text-slate-500" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
