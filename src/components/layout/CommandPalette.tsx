import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckSquare,
  Compass,
  FolderKanban,
  GitBranch,
  History,
  LayoutDashboard,
  PlusCircle,
  Search,
  Settings,
  Sliders,
  Bell,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LIFE_EVENTS } from '@/modules/life-events/eventsData';
import { cn } from '@/utils/cn';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  label: string;
  subtitle: string;
  group: 'Pages' | 'Your Plans' | 'Tasks' | 'Life Events';
  to: string;
  icon: React.FC<{ className?: string }>;
}

const PAGE_ITEMS: SearchResult[] = [
  { id: 'p-dash', label: 'Dashboard', subtitle: 'Overview & KPIs', group: 'Pages', to: '/dashboard', icon: LayoutDashboard },
  { id: 'p-plans', label: 'My Plans', subtitle: 'All life-change plans', group: 'Pages', to: '/plans', icon: FolderKanban },
  { id: 'p-new', label: 'Create New Plan', subtitle: 'Start a life event plan', group: 'Pages', to: '/plans/new', icon: PlusCircle },
  { id: 'p-map', label: 'Impact Map', subtitle: 'React Flow dependency graph', group: 'Pages', to: '/impact-map', icon: GitBranch },
  { id: 'p-tasks', label: 'My Tasks', subtitle: 'Search, filter & Kanban board', group: 'Pages', to: '/tasks', icon: CheckSquare },
  { id: 'p-sim', label: 'What-if Simulator', subtitle: 'Isolated scenario sandbox', group: 'Pages', to: '/simulator', icon: Sliders },
  { id: 'p-hist', label: 'History', subtitle: 'Completed & archived plans', group: 'Pages', to: '/history', icon: History },
  { id: 'p-notif', label: 'Notifications', subtitle: 'Alerts & reminders', group: 'Pages', to: '/notifications', icon: Bell },
  { id: 'p-set', label: 'Settings', subtitle: 'Profile, theme & preferences', group: 'Pages', to: '/settings', icon: Settings },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { plans, getAllTasks } = useApp();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const allTasks = getAllTasks();

    const planItems: SearchResult[] = plans.map((p) => ({
      id: `plan-${p.id}`,
      label: p.title,
      subtitle: `${p.status} plan · ${p.tasks.length} tasks`,
      group: 'Your Plans',
      to: `/plans/${p.id}`,
      icon: FolderKanban,
    }));

    const taskItems: SearchResult[] = allTasks.slice(0, 30).map((t) => ({
      id: `task-${t.id}`,
      label: t.title,
      subtitle: `${t.planTitle} · ${t.category}`,
      group: 'Tasks',
      to: `/plans/${t.planId}`,
      icon: CheckSquare,
    }));

    const eventItems: SearchResult[] = LIFE_EVENTS.map((e) => ({
      id: `evt-${e.id}`,
      label: e.title,
      subtitle: e.estimatedTasks,
      group: 'Life Events',
      to: `/plans/new/${e.id}`,
      icon: Compass,
    }));

    const combined = [...PAGE_ITEMS, ...planItems, ...eventItems, ...taskItems];
    if (!q) {
      return [...PAGE_ITEMS.slice(0, 6), ...planItems.slice(0, 3), ...eventItems.slice(0, 3)];
    }

    return combined
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [query, plans, getAllTasks]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        navigate(results[activeIndex].to);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-[#0D0F1A]/55 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global search palette"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-xl overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-elevated backdrop-blur-xl dark:border-white/15 dark:bg-[#171A2B]/95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200/70 px-4 py-3.5 dark:border-white/10">
          <Search className="h-5 w-5 shrink-0 text-primary-600 dark:text-[#9B8CFF]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, plans, tasks, or life events..."
            className="flex-1 bg-transparent text-sm text-[#17172B] placeholder:text-[#77778E] focus:outline-none dark:text-[#F4F3FF] dark:placeholder:text-[#A2A1B8]"
            aria-label="Search ChangeMap"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#77778E] hover:bg-slate-100 dark:text-[#A2A1B8] dark:hover:bg-[#20243A]"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#77778E] dark:text-[#A2A1B8]">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    navigate(item.to);
                    onClose();
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors',
                    active
                      ? 'bg-primary-50 text-[#17172B] dark:bg-[#20243A] dark:text-[#F4F3FF]'
                      : 'text-[#17172B] hover:bg-slate-50 dark:text-[#F4F3FF] dark:hover:bg-[#20243A]/60'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                        active
                          ? 'brand-btn-gradient text-white'
                          : 'bg-slate-100 text-[#77778E] dark:bg-[#20243A] dark:text-[#C4B5FD]'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{item.label}</p>
                      <p className="text-xs text-[#77778E] dark:text-[#A2A1B8] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-[#77778E] dark:bg-white/10 dark:text-[#A2A1B8]">
                      {item.group}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#77778E] dark:text-[#A2A1B8]" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200/70 bg-slate-50/70 px-4 py-2 text-[11px] text-[#77778E] dark:border-white/10 dark:bg-[#0D0F1A]/60 dark:text-[#A2A1B8]">
          <span>Navigate with ↑ ↓ and Enter</span>
          <span>Press Esc to close</span>
        </div>
      </div>
    </div>
  );
};
