import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CheckSquare,
  GitBranch,
  Layers,
  Monitor,
  Moon,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { LifeEventIcon } from '@/components/common/LifeEventIcon';
import { LIFE_EVENTS } from '@/modules/life-events/eventsData';
import { Button } from '@/components/common/Button';
import { useApp } from '@/context/AppContext';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Smart Action Planning',
    description:
      'Answer a short, event-specific questionnaire and get a tailored checklist of responsibilities grouped by priority and timeline.',
  },
  {
    icon: Layers,
    title: 'Change Impact Analysis',
    description:
      'See every account, document, utility, and service affected by a life event before you make an irreversible change.',
  },
  {
    icon: GitBranch,
    title: 'Dependency Detection',
    description:
      'Visualise prerequisite chains on an interactive graph and catch out-of-order task completions before they cause lockouts.',
  },
  {
    icon: Sliders,
    title: 'What-if Simulation',
    description:
      'Preview how changing your answers adds, removes, or rewires tasks — without modifying your saved action plan.',
  },
  {
    icon: CheckSquare,
    title: 'Task Management',
    description:
      'Track statuses, filter by priority, reschedule deadlines, and keep private notes in both list and card views.',
  },
  {
    icon: BarChart3,
    title: 'Progress Tracking',
    description:
      'Monitor active plans, blocked dependencies, upcoming due dates, and completion trends from one calm dashboard.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Select a Life Event',
    description: 'Choose from eight everyday transitions such as changing your phone number, moving homes, or switching jobs.',
  },
  {
    number: '02',
    title: 'Answer Relevant Questions',
    description: 'Walk through a short adaptive questionnaire. We never ask for passwords, PINs, OTPs, or full card details.',
  },
  {
    number: '03',
    title: 'Generate Your Action Plan',
    description: 'Receive a structured task list with clear due dates, reasons for each step, and an interactive dependency map.',
  },
  {
    number: '04',
    title: 'Complete Tasks with Confidence',
    description: 'Work through tasks in the right order, resolve flagged conflicts, and archive completed plans to history.',
  },
];

const BENEFITS = [
  'Prevents account lockouts caused by updating or closing services in the wrong sequence.',
  'Keeps every personal, financial, and administrative obligation visible in one place.',
  'Flags schedule mismatches and out-of-order completions early with clear recommendations.',
  'Designed with privacy in mind — zero sensitive credentials or banking numbers requested.',
];

export const LandingPage: React.FC = () => {
  const { preferences, updatePreferences } = useApp();
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#F7F7FC] text-[#17172B] dark:bg-[#0D0F1A] dark:text-[#F4F3FF]">
      {/* Ambient Background Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="animate-orb absolute -top-24 left-1/4 h-[32rem] w-[32rem] rounded-full bg-primary-400/20 blur-3xl dark:bg-primary-600/20" />
        <div className="animate-orb-reverse absolute top-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-secondary-400/20 blur-3xl dark:bg-secondary-600/15" />
        <div className="animate-orb absolute bottom-0 -left-20 h-96 w-96 rounded-full bg-accent/20 blur-3xl dark:bg-primary-500/10" />
      </div>

      {/* Floating Glass Header */}
      <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between rounded-2xl glass-panel px-4 sm:px-6 shadow-soft">
          <Link to="/" aria-label="ChangeMap Landing Page">
            <Logo />
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#77778E] dark:text-slate-300">
            <a href="#features" className="hover:text-primary-600 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-primary-600 transition-colors">
              How It Works
            </a>
            <a href="#life-events" className="hover:text-primary-600 transition-colors">
              Life Events
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <div
              className="hidden sm:flex items-center rounded-xl border border-slate-200/80 bg-white/80 p-1 shadow-sm dark:border-white/15 dark:bg-[#20243A]/90"
              role="group"
              aria-label="Theme selector"
            >
              {(
                [
                  { id: 'light', label: 'Light mode', Icon: Sun },
                  { id: 'dark', label: 'Dark mode', Icon: Moon },
                  { id: 'system', label: 'System theme', Icon: Monitor },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => updatePreferences({ theme: id })}
                  title={label}
                  aria-label={label}
                  aria-pressed={preferences.theme === id}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition-all ${
                    preferences.theme === id
                      ? 'brand-btn-gradient text-white shadow-sm'
                      : 'text-[#77778E] hover:text-[#17172B] dark:text-[#A2A1B8] dark:hover:text-[#F4F3FF]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-6 sm:pt-16 sm:pb-24 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-200/80 bg-white/80 backdrop-blur px-3.5 py-1.5 text-xs font-semibold text-primary-700 shadow-sm dark:border-primary-800 dark:bg-primary-950/60 dark:text-primary-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Personal Life Change Impact & Action Planning
            </div>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#17172B] sm:text-5xl lg:text-[56px] lg:leading-[1.06] dark:text-white">
              Navigate Life Changes with{' '}
              <span className="gradient-text">Confidence.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#77778E] sm:text-lg dark:text-slate-300">
              ChangeMap turns complex transitions — switching mobile numbers, relocating cities,
              changing jobs, or updating legal records — into clear, dependency-aware action plans
              so nothing important slips through the cracks.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/register">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Get Started Free
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg">
                  Explore Features
                </Button>
              </a>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-[#77778E] dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                Interactive demo ready
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                Zero sensitive credentials asked
              </span>
            </div>
          </div>

          {/* Floating Glassmorphic Dashboard Preview */}
          <div className="relative lg:col-span-6 lg:pl-6">
            {/* Floating Mini KPI Chip Top Right */}
            <div className="animate-float-slow hidden sm:flex items-center gap-2.5 absolute -top-5 -right-2 z-20 rounded-2xl glass-panel px-4 py-2.5 shadow-float">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-[#16A34A]">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#77778E]">
                  Progress
                </p>
                <p className="text-sm font-bold text-[#17172B] dark:text-white">68% Complete</p>
              </div>
            </div>

            {/* Main Preview Card */}
            <div className="rounded-3xl glass-panel p-5 sm:p-6 shadow-elevated">
              <div className="flex items-center justify-between border-b border-slate-200/70 pb-4 dark:border-slate-700/70">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    Live Impact Chain
                  </p>
                  <p className="text-base font-bold text-[#17172B] dark:text-white">
                    Mobile Number Change
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1 text-xs font-semibold text-[#16A34A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                  Mapped
                </span>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-800">
                <div className="h-full w-[68%] rounded-full progress-gradient animate-progress-bar" />
              </div>

              <div className="mt-5 space-y-2.5">
                {[
                  { title: 'Confirm dual-SIM transition window', state: 'Completed', dot: 'bg-[#16A34A]', badge: 'bg-emerald-100 text-emerald-700' },
                  { title: 'Update government & identity contact', state: 'In Progress', dot: 'bg-primary-600', badge: 'bg-primary-100 text-primary-700' },
                  { title: 'Update registered number with banks', state: 'Blocked', dot: 'bg-[#EF4444]', badge: 'bg-red-100 text-red-700' },
                  { title: 'Re-link UPI & verify alerts', state: 'Pending', dot: 'bg-slate-400', badge: 'bg-slate-100 text-slate-600' },
                ].map((node, idx) => (
                  <div key={node.title} className="relative">
                    <div className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/95 px-4 py-3 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 dark:bg-slate-900/90 dark:border-slate-700/80">
                      <span className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#17172B] dark:text-slate-200">
                        <span className={`h-2 w-2 rounded-full ${node.dot}`} />
                        {node.title}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${node.badge}`}>
                        {node.state}
                      </span>
                    </div>
                    {idx < 3 && (
                      <div className="mx-auto h-3 w-0.5 bg-gradient-to-b from-primary-300 to-secondary-300 dark:from-primary-700 dark:to-secondary-700" aria-hidden="true" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Floating Conflict Alert Chip Bottom Left */}
            <div className="animate-float-delayed mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 z-20 max-w-xs rounded-2xl border border-amber-200/90 bg-white/95 backdrop-blur-xl p-3.5 shadow-float dark:border-amber-800/80 dark:bg-slate-900/95">
              <div className="flex items-start gap-2.5 text-xs">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-[#F59E0B]">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-bold text-[#17172B] dark:text-white">Conflict Detected</p>
                  <p className="text-[#77778E] dark:text-slate-400 mt-0.5">
                    Bank update depends on identity portal confirmation first.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider gradient-text">
            Platform Capabilities
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#17172B] dark:text-white">
            Built to keep complex transitions orderly
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#77778E] dark:text-slate-400">
            Every feature works together so you know what to do first, what depends on what, and what changes if your plans shift.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="group rounded-3xl glass-card glass-card-hover p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500/15 to-secondary-500/15 text-primary-600 transition-transform duration-300 group-hover:scale-110 dark:from-primary-500/25 dark:to-secondary-500/25 dark:text-primary-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-base font-bold text-[#17172B] dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#77778E] dark:text-slate-400">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="rounded-[2rem] glass-panel p-8 sm:p-12 shadow-card">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-wider gradient-text">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#17172B] dark:text-white">
              Four steps from uncertainty to clarity
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200/70 bg-white/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-card dark:border-slate-800 dark:bg-slate-900/70"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl brand-btn-gradient text-xs font-bold text-white shadow-glow">
                  {step.number}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#17172B] dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#77778E] dark:text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Life Events */}
      <section id="life-events" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider gradient-text">
              Supported Life Events
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#17172B] dark:text-white">
              Eight tailored planning templates
            </h2>
          </div>
          <Link to="/register">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Start a plan
            </Button>
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LIFE_EVENTS.map((event) => (
            <div
              key={event.id}
              className="group rounded-3xl glass-card glass-card-hover p-5"
            >
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-110 ${event.accentColor}`}>
                <LifeEventIcon name={event.iconName} className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-[#17172B] dark:text-white">
                {event.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#77778E] dark:text-slate-400">
                {event.description}
              </p>
              <p className="mt-3 text-[11px] font-semibold text-primary-600/80 dark:text-primary-400">
                {event.estimatedTasks} · {event.estimatedTime}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits / CTA Section */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] brand-btn-gradient p-8 sm:p-12 text-white shadow-float">
          <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-60 w-60 rounded-full bg-accent/30 blur-2xl" />
          <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ready to plan your next transition without stress?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/85">
                Checklists alone miss ordering rules. ChangeMap maps dependencies so every update happens calmly and safely.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/register">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-primary-700 shadow-lg transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
                <Link to="/login">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/40 bg-white/10 backdrop-blur px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    Open Demo Workspace
                  </button>
                </Link>
              </div>
            </div>
            <ul className="space-y-3.5">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-sm text-white/95">
                  <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200/70 bg-white/60 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Logo />
          <p className="text-xs text-[#77778E] dark:text-slate-400 max-w-md">
            ChangeMap provides general planning checklists and dependency visualisations. It does not constitute legal, financial, or regulatory advice.
          </p>
          <div className="flex items-center gap-5 text-xs font-semibold text-[#77778E] dark:text-slate-400">
            <Link to="/login" className="hover:text-primary-600">
              Log in
            </Link>
            <Link to="/register" className="hover:text-primary-600">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
