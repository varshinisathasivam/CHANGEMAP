import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Search, ShieldCheck } from 'lucide-react';
import { LIFE_EVENTS } from '@/modules/life-events/eventsData';
import { LifeEventIcon } from '@/components/common/LifeEventIcon';
import { PageHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { useApp } from '@/context/AppContext';

export const CreatePlanPage: React.FC = () => {
  const navigate = useNavigate();
  const { drafts } = useApp();
  const [search, setSearch] = useState('');
  const [areaFilter, setAreaFilter] = useState('All');

  const allAreas = useMemo(() => {
    const set = new Set<string>();
    LIFE_EVENTS.forEach((e) => e.affectedAreas.forEach((a) => set.add(a)));
    return ['All', ...Array.from(set).sort().slice(0, 8)];
  }, []);

  const filteredEvents = useMemo(() => {
    return LIFE_EVENTS.filter((event) => {
      if (areaFilter !== 'All' && !event.affectedAreas.includes(areaFilter)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          event.title.toLowerCase().includes(q) ||
          event.description.toLowerCase().includes(q) ||
          event.affectedAreas.some((a) => a.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [search, areaFilter]);

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        title="Create New Plan"
        description="Choose the life event you are preparing for. ChangeMap will guide you through a tailored questionnaire and build your dependency-aware action plan."
      />

      <div className="flex items-start gap-3 rounded-2xl border border-primary-200/80 bg-white/75 backdrop-blur px-4 py-3.5 text-xs text-primary-800 shadow-sm dark:border-white/10 dark:bg-[#171A2B]/80 dark:text-[#C4B5FD]">
        <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-primary-600 dark:text-[#9B8CFF]" />
        <span>
          Privacy-first planning: our questionnaires never ask for passwords, PINs, OTPs, or full bank/card numbers.
        </span>
      </div>

      {/* Category Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#77778E] dark:text-[#A2A1B8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search life events..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3.5 text-sm text-[#17172B] placeholder:text-[#77778E] focus:border-primary-500 focus:outline-none dark:border-white/15 dark:bg-[#171A2B] dark:text-[#F4F3FF] dark:placeholder:text-[#A2A1B8]"
            aria-label="Search life event categories"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {allAreas.map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => setAreaFilter(area)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                areaFilter === area
                  ? 'brand-btn-gradient text-white shadow-sm'
                  : 'border border-slate-200/80 bg-white/80 text-[#77778E] hover:border-primary-300 hover:text-[#17172B] dark:border-white/10 dark:bg-[#171A2B] dark:text-[#A2A1B8] dark:hover:text-[#F4F3FF]'
              }`}
            >
              {area}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filteredEvents.map((event) => {
          const hasDraft = Boolean(drafts[event.id]);
          return (
            <div
              key={event.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl glass-card glass-card-hover p-5"
            >
              {/* Soft Top Gradient Accent Strip */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#635BDB] via-[#8B5CF6] to-[#A78BFA] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm transition-transform duration-300 group-hover:scale-110 ${event.accentColor}`}>
                    <LifeEventIcon name={event.iconName} className="h-5 w-5" />
                  </div>
                  {hasDraft && (
                    <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 shadow-sm">
                      Draft saved
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-base font-bold text-[#17172B] dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {event.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#77778E] dark:text-slate-400">
                  {event.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {event.affectedAreas.slice(0, 3).map((area) => (
                    <span
                      key={area}
                      className="rounded-lg bg-primary-50/80 px-2.5 py-0.5 text-[10px] font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100/90 dark:border-slate-800">
                <div className="flex items-center justify-between text-[11px] font-medium text-[#77778E] mb-3">
                  <span>{event.estimatedTasks}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-primary-500" />
                    {event.estimatedTime}
                  </span>
                </div>
                <Button
                  className="w-full"
                  variant={hasDraft ? 'secondary' : 'outline'}
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  onClick={() => navigate(`/plans/new/${event.id}`)}
                >
                  {hasDraft ? 'Resume Draft' : 'Select Event'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
