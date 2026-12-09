import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  Cpu,
  Lock,
  UserCheck,
  CheckCircle,
  XCircle,
  FileText,
  AlertCircle,
} from 'lucide-react';
import type { User, ModelInfo } from '../../types/index.ts';

interface AdminPanelProps {
  users: User[];
  models: ModelInfo[];
  currentUser: User | null;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  users,
  models,
  currentUser,
}) => {
  const [userList, setUserList] = useState<User[]>(users);
  const [modelCatalogue, setModelCatalogue] = useState<ModelInfo[]>(models);

  const toggleUserRole = (id: string) => {
    setUserList((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          const nextRole: User['role'] = u.role === 'admin' ? 'member' : 'admin';
          return { ...u, role: nextRole };
        }
        return u;
      })
    );
  };

  const toggleModelStatus = (id: string) => {
    setModelCatalogue((prev) =>
      prev.map((m) => (m.id === id ? { ...m, connected: !m.connected } : m))
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-950 text-slate-100 light:bg-slate-50 light:text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-rose-400" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white light:text-slate-900">
              System Administration
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            RBAC role governance, frontier model authorization, and platform-wide security policies
          </p>
        </div>

        <span className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-300">
          Super Admin Privileges Active
        </span>
      </div>

      {/* User Governance Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 light:border-slate-200 light:bg-white shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white light:text-slate-900">User Directory & Roles</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">{userList.length} members</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400 light:border-slate-200">
              <tr>
                <th className="py-2.5 font-semibold">User</th>
                <th className="py-2.5 font-semibold">Email</th>
                <th className="py-2.5 font-semibold">Status</th>
                <th className="py-2.5 font-semibold">Role</th>
                <th className="py-2.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 light:divide-slate-200">
              {userList.map((u) => (
                <tr key={u.id} className="hover:bg-slate-900/60 light:hover:bg-slate-50">
                  <td className="py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 font-bold text-white text-[11px]">
                        {u.initials}
                      </div>
                      <span className="font-semibold text-slate-200 light:text-slate-800">{u.name}</span>
                    </div>
                  </td>
                  <td className="py-3 text-slate-400">{u.email}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        u.role === 'admin' || u.role === 'owner'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {u.role !== 'owner' && (
                      <button
                        onClick={() => toggleUserRole(u.id)}
                        className="text-[11px] text-blue-400 hover:underline"
                      >
                        Change to {u.role === 'admin' ? 'Member' : 'Admin'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Catalogue Governance */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 light:border-slate-200 light:bg-white shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white light:text-slate-900">Model Access & Deployment Policies</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Workspace Controls</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {modelCatalogue.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3 light:border-slate-200 light:bg-slate-50"
            >
              <div className="flex items-center gap-2.5">
                <div className={`flex h-7 w-7 items-center justify-center rounded text-xs font-bold text-white ${m.avatarBg}`}>
                  {m.provider[0]}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-200 light:text-slate-800">{m.name}</p>
                  <p className="text-[10px] text-slate-400">{m.provider}</p>
                </div>
              </div>

              <button
                onClick={() => toggleModelStatus(m.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  m.connected
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {m.connected ? 'Allowed in Rooms' : 'Restricted'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
