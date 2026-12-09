import React from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Check,
  X,
  FileCode,
  Lock,
  UserCheck,
} from 'lucide-react';
import type { RiskItem } from '../../types/index.ts';

interface RiskManagementProps {
  risks: RiskItem[];
  onApproveRisk: (id: string) => Promise<void>;
  onRejectRisk: (id: string) => Promise<void>;
}

export const RiskManagement: React.FC<RiskManagementProps> = ({
  risks,
  onApproveRisk,
  onRejectRisk,
}) => {
  const pending = risks.filter((r) => r.status === 'pending');
  const resolved = risks.filter((r) => r.status !== 'pending');

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-rose-400" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white light:text-slate-900">
              Risk Management & Human-in-the-Loop
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Enforce strict approval checkpoints before autonomous agents or AI models execute sensitive code, dependency, or file operations
          </p>
        </div>

        <span className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-400">
          {pending.length} Actions Awaiting Human Sign-off
        </span>
      </div>

      {/* Pending Approvals Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-white light:text-slate-900 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400" />
          <span>Pending Authorization Queue</span>
        </h3>

        {pending.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-8 text-center text-slate-400 light:border-slate-200 light:bg-white">
            <CheckCircle className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-200 light:text-slate-800">All Operations Clear</p>
            <p className="text-xs text-slate-500">No actions currently require manual human approval.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pending.map((risk) => (
              <div
                key={risk.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-rose-500/30 bg-rose-950/20 p-5 light:border-rose-200 light:bg-rose-50/50 shadow-sm"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300 uppercase">
                      {risk.severity} Risk
                    </span>
                    <h4 className="text-sm font-bold text-white light:text-slate-900">{risk.title}</h4>
                  </div>
                  <p className="text-xs text-slate-300 light:text-slate-700">{risk.description}</p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Initiated by {risk.agentOrModel} · {risk.timestamp}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => onApproveRisk(risk.id)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-sm"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve Action</span>
                  </button>
                  <button
                    onClick={() => onRejectRisk(risk.id)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Historical Audit Log */}
      <div className="space-y-4 pt-4 border-t border-slate-800 light:border-slate-200">
        <h3 className="text-sm font-bold text-white light:text-slate-900">Audit History & Logged Events</h3>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 divide-y divide-slate-800 light:border-slate-200 light:bg-white light:divide-slate-200 overflow-hidden shadow-sm">
          {resolved.map((risk) => (
            <div key={risk.id} className="flex items-center justify-between p-4 text-xs">
              <div>
                <p className="font-semibold text-slate-200 light:text-slate-800">{risk.title}</p>
                <p className="text-[11px] text-slate-400">{risk.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-slate-500">{risk.timestamp}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    risk.status === 'approved'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : risk.status === 'rejected'
                      ? 'bg-rose-500/10 text-rose-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {risk.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
