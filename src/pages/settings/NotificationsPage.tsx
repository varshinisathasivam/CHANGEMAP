import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCheck, Clock, Info } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, PageHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { cn, formatRelativeTime } from '@/utils/cn';

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const iconFor = (type: string) => {
    switch (type) {
      case 'blocked':
      case 'overdue':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'reminder':
        return <Clock className="h-4 w-4 text-amber-600" />;
      default:
        return <Info className="h-4 w-4 text-primary-700" />;
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Notifications"
        description="Upcoming reminders, overdue alerts, blocked task notices, and plan updates."
        actions={
          unreadNotificationsCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<CheckCheck className="h-4 w-4" />}
              onClick={markAllNotificationsRead}
            >
              Mark all as read
            </Button>
          )
        }
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
            filter === 'all'
              ? 'bg-primary-700 text-white'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
            filter === 'unread'
              ? 'bg-primary-700 text-white'
              : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          Unread ({unreadNotificationsCount})
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="You’re all caught up"
          description="There are no unread notifications right now."
        />
      ) : (
        <Card padding="none" className="divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {items.map((n) => (
            <div
              key={n.id}
              className={cn(
                'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 transition-colors',
                !n.read && 'bg-indigo-50/40 dark:bg-indigo-950/20'
              )}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                  {iconFor(n.type)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {n.title}
                    </h3>
                    {!n.read && (
                      <span className="h-2 w-2 rounded-full bg-primary-700" aria-label="Unread" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {n.message}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {formatRelativeTime(n.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.actionUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigate(n.actionUrl!);
                    }}
                  >
                    Open
                  </Button>
                )}
                {!n.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markNotificationRead(n.id)}
                  >
                    Mark read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};
