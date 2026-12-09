import React, { useState } from 'react';
import { UserPlus, X, Copy, Check, Mail, Shield } from 'lucide-react';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomName: string;
}

export const InviteModal: React.FC<InviteModalProps> = ({
  isOpen,
  onClose,
  roomName,
}) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'member' | 'guest'>('member');
  const [copied, setCopied] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  if (!isOpen) return null;

  const inviteLink = `${window.location.origin}/join/${roomName.toLowerCase().replace(/\s+/g, '-')}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSentSuccess(true);
    setTimeout(() => {
      setSentSuccess(false);
      setEmail('');
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4 light:border-slate-300 light:bg-white">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-400" />
            <h3 className="text-base font-bold text-white light:text-slate-900">
              Invite to {roomName}
            </h3>
          </div>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        {sentSuccess ? (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-center text-emerald-400 space-y-1">
            <Check className="h-6 w-6 mx-auto" />
            <p className="text-sm font-bold">Invitation Dispatched!</p>
            <p className="text-xs text-emerald-300/80">User has been granted instant workspace access.</p>
          </div>
        ) : (
          <form onSubmit={handleSendInvite} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Invite by Email</label>
              <div className="flex items-center rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 focus-within:border-blue-500 light:border-slate-300 light:bg-slate-50">
                <Mail className="h-4 w-4 text-slate-400 mr-2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teammate@company.com"
                  className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-hidden light:text-slate-900"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Room Permission Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 light:border-slate-300 light:bg-slate-50 light:text-slate-900"
              >
                <option value="member">Member (Can prompt models & add files)</option>
                <option value="guest">Guest (Read-only observation mode)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors"
            >
              Send Invitation
            </button>
          </form>
        )}

        <div className="space-y-2 pt-2 border-t border-slate-800 light:border-slate-200">
          <label className="text-xs font-semibold text-slate-400">Or Share Direct Room Link</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={inviteLink}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-slate-300 font-mono light:border-slate-300 light:bg-slate-50 light:text-slate-800 truncate"
            />
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 light:border-slate-300 light:bg-slate-100 light:text-slate-800"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
