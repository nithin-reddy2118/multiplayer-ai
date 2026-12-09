import React from 'react';
import {
  Bell,
  X,
  AlertTriangle,
  Coins,
  CheckCircle,
  Sparkles,
  Bot,
} from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToRisk: () => void;
  onNavigateToUsage: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateToRisk,
  onNavigateToUsage,
}) => {
  if (!isOpen) return null;

  const notifications = [
    {
      id: 'notif_1',
      title: 'Human Approval Required',
      description: 'Coding Architect requested permission to commit auth rewrite.',
      time: '10:14 AM',
      type: 'risk',
      icon: AlertTriangle,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
      action: onNavigateToRisk,
      actionText: 'Review Risk',
    },
    {
      id: 'notif_2',
      title: 'Room Budget 60% Used',
      description: 'Project Alpha has used 120 of 200 allotted coins.',
      time: '10:05 AM',
      type: 'usage',
      icon: Coins,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      action: onNavigateToUsage,
      actionText: 'View Coins',
    },
    {
      id: 'notif_3',
      title: 'Research Assistant Finished Task',
      description: 'Synthesized 14 scientific papers on EU AI Act compliance tiers.',
      time: '09:48 AM',
      type: 'agent',
      icon: Bot,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs">
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-sm border-l border-slate-800 bg-slate-950 p-6 shadow-2xl space-y-5 light:border-slate-200 light:bg-white overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 light:border-slate-200">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-blue-400" />
              <h3 className="text-sm font-bold text-white light:text-slate-900">
                Workspace Notifications
              </h3>
            </div>
            <button onClick={onClose} className="rounded p-1 text-slate-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3">
            {notifications.map((n) => {
              const Icon = n.icon;
              return (
                <div
                  key={n.id}
                  className={`rounded-xl border p-3.5 space-y-2 text-xs ${n.color}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0" />
                      <h4 className="font-bold text-white light:text-slate-900">{n.title}</h4>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono shrink-0">{n.time}</span>
                  </div>

                  <p className="text-[11px] text-slate-300 light:text-slate-700 leading-relaxed">
                    {n.description}
                  </p>

                  {n.action && (
                    <button
                      onClick={() => {
                        n.action();
                        onClose();
                      }}
                      className="text-[11px] font-bold text-blue-400 hover:underline"
                    >
                      {n.actionText} →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
