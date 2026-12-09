import React, { useState } from 'react';
import { User, X, Check, Sparkles, LogIn, UserPlus } from 'lucide-react';
import type { User as UserType } from '../../types/index.ts';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserType[];
  currentUser: UserType | null;
  onSwitchUser: (userId: string) => Promise<void>;
  onLoginCustom: (email: string) => Promise<void>;
  onSignupCustom: (name: string, email: string) => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  users,
  currentUser,
  onSwitchUser,
  onLoginCustom,
  onSignupCustom,
}) => {
  const [tab, setTab] = useState<'demo' | 'custom'>('demo');
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim()) return;
    setIsSubmitting(true);
    try {
      if (customName.trim()) {
        await onSignupCustom(customName, customEmail);
      } else {
        await onLoginCustom(customEmail);
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl light:border-slate-300 light:bg-white space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-400" />
            <h3 className="text-base font-bold text-white light:text-slate-900">
              User Account & Demo Profiles
            </h3>
          </div>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs font-semibold light:border-slate-200 light:bg-slate-100">
          <button
            onClick={() => setTab('demo')}
            className={`flex-1 py-1.5 rounded-lg transition-colors ${
              tab === 'demo' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white light:text-slate-600'
            }`}
          >
            1-Click Demo Profiles
          </button>
          <button
            onClick={() => setTab('custom')}
            className={`flex-1 py-1.5 rounded-lg transition-colors ${
              tab === 'custom' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white light:text-slate-600'
            }`}
          >
            Custom Sign In
          </button>
        </div>

        {tab === 'demo' && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-400">
              Select any pre-configured persona to test different permissions and room roles:
            </p>
            {users.map((u) => {
              const isCurrent = currentUser?.id === u.id;
              return (
                <button
                  key={u.id}
                  onClick={async () => {
                    await onSwitchUser(u.id);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-xs transition-colors ${
                    isCurrent
                      ? 'border-blue-500 bg-blue-600/15 text-blue-300'
                      : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 light:border-slate-200 light:bg-slate-50 light:text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 font-bold text-white text-xs">
                      {u.initials}
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-slate-100 light:text-slate-900">{u.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono capitalize">
                        {u.role} · {u.email}
                      </p>
                    </div>
                  </div>
                  {isCurrent && <Check className="h-4 w-4 text-blue-400" />}
                </button>
              );
            })}
          </div>
        )}

        {tab === 'custom' && (
          <form onSubmit={handleCustomSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Full Name (Optional for sign up)</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Jordan Smith"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Email Address</label>
              <input
                type="email"
                required
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="jordan@company.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100 focus:outline-hidden focus:border-blue-500 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !customEmail.trim()}
              className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {isSubmitting ? 'Authenticating...' : customName ? 'Create Account & Sign In' : 'Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
