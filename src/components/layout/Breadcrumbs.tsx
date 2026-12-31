import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getLifeEventById } from '@/modules/life-events/eventsData';
import { LifeEventId } from '@/types';

const ROUTE_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  plans: 'My Plans',
  new: 'Create New Plan',
  'impact-map': 'Impact Map',
  tasks: 'Tasks',
  simulator: 'What-if Simulator',
  history: 'History',
  notifications: 'Notifications',
  settings: 'Settings',
};

export const Breadcrumbs: React.FC<{ overrideLast?: string }> = ({ overrideLast }) => {
  const location = useLocation();
  const { plans } = useApp();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length <= 1 && !overrideLast) return null;

  const resolveSegmentLabel = (seg: string): string => {
    if (ROUTE_LABELS[seg]) return ROUTE_LABELS[seg];
    const matchedPlan = plans.find((p) => p.id === seg);
    if (matchedPlan) return matchedPlan.title;
    const matchedEvent = getLifeEventById(seg as LifeEventId);
    if (matchedEvent) return matchedEvent.title;
    return decodeURIComponent(seg).replace(/-/g, ' ');
  };

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1 hover:text-primary-700 dark:hover:text-primary-400 transition-colors"
      >
        <Home className="h-3.5 w-3.5" />
        <span className="sr-only">Dashboard</span>
      </Link>
      {segments.map((seg, idx) => {
        const isLast = idx === segments.length - 1;
        const to = `/${segments.slice(0, idx + 1).join('/')}`;
        const label = isLast && overrideLast ? overrideLast : resolveSegmentLabel(seg);
        return (
          <React.Fragment key={to}>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            {isLast ? (
              <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[220px] capitalize">
                {label}
              </span>
            ) : (
              <Link
                to={to}
                className="hover:text-primary-700 dark:hover:text-primary-400 transition-colors capitalize truncate max-w-[160px]"
              >
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
