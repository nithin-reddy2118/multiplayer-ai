import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Bot,
  User,
  Clock,
  AlertCircle,
  MoreVertical,
  CheckCircle2,
  Calendar,
  X,
} from 'lucide-react';
import type { TaskItem, Agent } from '../../types/index.ts';

interface TaskManagerProps {
  tasks: TaskItem[];
  agents: Agent[];
  onCreateTask: (task: Partial<TaskItem>) => Promise<void>;
  onUpdateTask: (id: string, updates: Partial<TaskItem>) => Promise<void>;
}

export const TaskManager: React.FC<TaskManagerProps> = ({
  tasks,
  agents,
  onCreateTask,
  onUpdateTask,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [assigneeAgentId, setAssigneeAgentId] = useState(agents[0]?.id || 'agent_research');
  const [dueDate, setDueDate] = useState('Nov 6, 2026');

  const columns: { id: TaskItem['status']; title: string; color: string }[] = [
    { id: 'backlog', title: 'Backlog', color: 'border-slate-700' },
    { id: 'in_progress', title: 'In Progress', color: 'border-blue-500' },
    { id: 'review', title: 'Verification & Review', color: 'border-amber-500' },
    { id: 'completed', title: 'Completed', color: 'border-emerald-500' },
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const chosenAgent = agents.find((a) => a.id === assigneeAgentId);

    await onCreateTask({
      title: newTitle,
      description: newDesc,
      priority: newPriority,
      assignedTo: {
        type: 'agent',
        id: assigneeAgentId,
        name: chosenAgent?.name || 'Research Assistant',
      },
      dueDate,
    });

    setNewTitle('');
    setNewDesc('');
    setShowCreateModal(false);
  };

  const cycleStatus = async (task: TaskItem) => {
    const nextStatusMap: Record<TaskItem['status'], TaskItem['status']> = {
      backlog: 'in_progress',
      in_progress: 'review',
      review: 'completed',
      completed: 'backlog',
    };
    await onUpdateTask(task.id, { status: nextStatusMap[task.status] });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-emerald-400" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white light:text-slate-900">
              Task & Workflow Manager
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Collaboratively orchestrate multi-step initiatives delegated to autonomous agents and team members
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition-colors shadow-sm"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Task</span>
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          return (
            <div
              key={col.id}
              className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/40 p-4 space-y-3 light:border-slate-200 light:bg-white min-h-[450px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 light:border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white light:text-slate-900">{col.title}</span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400 light:bg-slate-100">
                    {colTasks.length}
                  </span>
                </div>
              </div>

              {/* Task Cards */}
              <div className="flex-1 space-y-3 overflow-y-auto">
                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    className="group rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2.5 hover:border-slate-700 transition-all light:border-slate-200 light:bg-slate-50 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-200 light:text-slate-900 leading-snug">
                        {task.title}
                      </h4>
                      <span
                        className={`rounded px-1.5 py-0.2 text-[9px] font-bold uppercase shrink-0 ${
                          task.priority === 'critical'
                            ? 'bg-rose-500/20 text-rose-300'
                            : task.priority === 'high'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-blue-500/20 text-blue-300'
                        }`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-[11px] text-slate-400 line-clamp-2">{task.description}</p>
                    )}

                    {/* Assignee & Due Date */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 light:border-slate-200 text-[11px]">
                      <div className="flex items-center gap-1.5 text-blue-400">
                        {task.assignedTo.type === 'agent' ? (
                          <Bot className="h-3.5 w-3.5" />
                        ) : (
                          <User className="h-3.5 w-3.5" />
                        )}
                        <span className="truncate max-w-[100px]">{task.assignedTo.name}</span>
                      </div>

                      <div className="flex items-center gap-1 text-slate-500 font-mono text-[10px]">
                        <Calendar className="h-3 w-3" />
                        <span>{task.dueDate}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => cycleStatus(task)}
                      className="w-full rounded bg-slate-800 py-1 text-[10px] font-semibold text-slate-300 hover:bg-slate-700 transition-colors light:bg-slate-200 light:text-slate-800"
                    >
                      Advance Status →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4 light:border-slate-200 light:bg-white"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
              <h3 className="text-sm font-bold text-white light:text-slate-900">Create New Collaborative Task</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Task Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Audit API routes for prompt injection"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Description</label>
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Detailed objectives and expected deliverables..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Assignee Agent</label>
                <select
                  value={assigneeAgentId}
                  onChange={(e) => setAssigneeAgentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
                >
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Priority</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800 light:border-slate-200">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
