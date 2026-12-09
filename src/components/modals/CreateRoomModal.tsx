import React, { useState } from 'react';
import { PlusCircle, X, Check, Users, Sparkles } from 'lucide-react';
import type { ModelInfo } from '../../types/index.ts';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  models: ModelInfo[];
  onCreateRoom: (data: { name: string; subtitle?: string; selectedModelIds: string[] }) => Promise<void>;
}

export const CreateRoomModal: React.FC<CreateRoomModalProps> = ({
  isOpen,
  onClose,
  models,
  onCreateRoom,
}) => {
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'gemini-3.8-flash',
    'claude-3-5-sonnet',
    'gpt-4o',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleModel = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((m) => m !== id) : prev) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    try {
      await onCreateRoom({
        name,
        subtitle: subtitle || 'Custom multi-model collaboration chamber',
        selectedModelIds: selectedIds,
      });
      setName('');
      setSubtitle('');
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4 light:border-slate-300 light:bg-white"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-blue-400" />
            <h3 className="text-base font-bold text-white light:text-slate-900">
              Create AI Collaboration Room
            </h3>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Room Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Q4 Security Audit, Product Launch Sprint"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Description / Focus Area</label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Brief team objective and target output"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
          />
        </div>

        {/* Models to attach */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-300 light:text-slate-700">
            Initial Connected Models ({selectedIds.length} selected)
          </label>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
            {models.map((m) => {
              const isSelected = selectedIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleModel(m.id)}
                  className={`flex items-center justify-between rounded-xl border p-2 text-xs transition-colors text-left ${
                    isSelected
                      ? 'border-blue-500 bg-blue-600/15 text-blue-300'
                      : 'border-slate-800 bg-slate-950 text-slate-400 light:border-slate-200 light:bg-slate-50'
                  }`}
                >
                  <div className="truncate">
                    <p className="font-semibold truncate">{m.name}</p>
                    <p className="text-[10px] text-slate-500">{m.provider}</p>
                  </div>
                  {isSelected && <Check className="h-3.5 w-3.5 text-blue-400 shrink-0" />}
                </button>
              );
            })}
          </div>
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
            disabled={isSubmitting || !name.trim()}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {isSubmitting ? 'Launching Chamber...' : 'Launch Chamber'}
          </button>
        </div>
      </form>
    </div>
  );
};
