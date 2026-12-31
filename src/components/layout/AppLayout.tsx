import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowUp,
  Bell,
  CheckCheck,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  GitBranch,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Moon,
  PlusCircle,
  Search,
  Settings,
  Sliders,
  Sparkles,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useApp } from '@/context/AppContext';
import { cn, formatRelativeTime } from '@/utils/cn';
import { Breadcrumbs } from './Breadcrumbs';
import { CommandPalette } from './CommandPalette';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/plans', label: 'My Plans', icon: FolderKanban },
  { to: '/plans/new', label: 'Create New Plan', icon: PlusCircle },
  { to: '/impact-map', label: 'Impact Map', icon: GitBranch },
  { to: '/tasks', label: 'My Tasks', icon: CheckSquare },
  { to: '/simulator', label: 'What-if Simulator', icon: Sliders },
  { to: '/history', label: 'History', icon: History },
  { to: '/notifications', label: 'Notifications', icon: Bell, showBadge: true },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppLayout: React.FC = () => {
  const {
    user,
    logout,
    preferences,
    updatePreferences,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 320);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate('/login');
  };

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/plans'}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'brand-btn-gradient text-white shadow-glow'
                  : 'text-[#77778E] hover:bg-primary-50/70 hover:text-[#17172B] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white',
                !isMobile && collapsed && 'justify-center px-2.5'
              )
            }
            title={!isMobile && collapsed ? item.label : undefined}
          >
            <Icon className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105" />
            {(isMobile || !collapsed) && (
              <span className="flex-1 truncate">{item.label}</span>
            )}
            {item.showBadge && unreadNotificationsCount > 0 && (isMobile || !collapsed) && (
              <span className="rounded-full bg-[#EF4444] px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">
                {unreadNotificationsCount}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="relative min-h-screen flex overflow-x-hidden bg-[#F7F7FC] dark:bg-[#0D0F1A]">
      {/* Subtle Ambient Animated Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="animate-orb absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary-400/15 blur-3xl dark:bg-primary-600/15" />
        <div className="animate-orb-reverse absolute top-1/2 -left-32 h-[28rem] w-[28rem] rounded-full bg-secondary-400/12 blur-3xl dark:bg-secondary-600/10" />
        <div className="animate-orb absolute -bottom-24 right-1/3 h-80 w-80 rounded-full bg-accent/15 blur-3xl dark:bg-primary-500/10" />
      </div>

      {/* Desktop Floating Glass Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:fixed lg:top-4 lg:bottom-4 lg:left-4 z-30 rounded-3xl glass-panel shadow-card transition-all duration-300 overflow-hidden',
          collapsed ? 'lg:w-[82px]' : 'lg:w-64'
        )}
      >
        <div
          className={cn(
            'flex h-[70px] items-center border-b border-slate-200/60 px-4 dark:border-white/10',
            collapsed ? 'justify-center' : 'justify-between'
          )}
        >
          <Link to="/dashboard" aria-label="ChangeMap Home">
            <Logo compact={collapsed} />
          </Link>
        </div>

        {renderNavLinks(false)}

        {/* Sidebar Profile + Controls */}
        <div className="border-t border-slate-200/60 p-3 dark:border-white/10 space-y-1.5">
          {!collapsed && (
            <div className="mb-2 flex items-center gap-2.5 rounded-2xl border border-primary-100/70 bg-gradient-to-r from-primary-50/90 to-secondary-50/70 p-2.5 dark:border-white/10 dark:from-[#20243A] dark:to-[#1B1F33]">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl brand-btn-gradient text-xs font-bold text-white shadow-sm">
                {user.avatarInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#17172B] dark:text-white truncate">
                  {user.fullName}
                </p>
                <p className="text-[10px] text-[#77778E] dark:text-slate-400 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-[#77778E] hover:bg-primary-50/70 hover:text-primary-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors',
              collapsed && 'justify-center px-2'
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4 shrink-0" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 shrink-0" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#77778E] hover:bg-red-50 hover:text-[#EF4444] dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition-colors',
              collapsed && 'justify-center px-2'
            )}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#17172B]/45 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="animate-fade-up relative z-10 flex w-72 max-w-[85vw] flex-col rounded-r-3xl bg-white/95 backdrop-blur-xl shadow-elevated dark:bg-slate-900/95">
            <div className="flex h-16 items-center justify-between border-b border-slate-200/70 px-4 dark:border-slate-800">
              <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                <Logo />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(true)}
            <div className="border-t border-slate-200/70 p-3 dark:border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#EF4444] hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                <LogOut className="h-[18px] w-[18px]" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={cn(
          'relative z-10 flex min-w-0 flex-1 flex-col transition-all duration-300',
          collapsed ? 'lg:pl-[106px]' : 'lg:pl-[284px]'
        )}
      >
        {/* Floating Top Bar */}
        <header className="sticky top-0 z-20 px-4 pt-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 rounded-2xl glass-panel px-4 sm:px-5 shadow-soft">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl p-2 text-[#17172B] hover:bg-primary-50 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="lg:hidden">
                <Logo compact />
              </div>
              <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-primary-50 border border-primary-200/70 px-3 py-1 text-[11px] font-semibold text-primary-700 whitespace-nowrap dark:bg-[#20243A] dark:border-white/10 dark:text-[#C4B5FD]">
                <Sparkles className="h-3 w-3" />
                Local Demo Workspace
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Global Search Trigger */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-10 items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 text-xs font-medium text-[#77778E] shadow-sm transition-all hover:border-primary-300 hover:text-primary-600 dark:border-white/15 dark:bg-[#20243A]/90 dark:text-[#A2A1B8] dark:hover:border-[#9B8CFF]/60 dark:hover:text-[#F4F3FF]"
                aria-label="Open global search (Ctrl+K)"
              >
                <Search className="h-4 w-4 shrink-0" />
                <span className="hidden md:inline">Search...</span>
                <kbd className="hidden lg:inline rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:border-white/15 dark:bg-[#171A2B] dark:text-[#A2A1B8]">
                  Ctrl K
                </kbd>
              </button>

              {/* 3-way Theme Selector */}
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
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-lg transition-all',
                      preferences.theme === id
                        ? 'brand-btn-gradient text-white shadow-sm'
                        : 'text-[#77778E] hover:text-[#17172B] dark:text-[#A2A1B8] dark:hover:text-[#F4F3FF]'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>

              {/* Quick Settings Link */}
              <Link
                to="/settings"
                className="hidden md:flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-[#77778E] shadow-sm transition-all hover:border-primary-300 hover:text-primary-600 dark:border-white/15 dark:bg-[#20243A]/90 dark:text-[#A2A1B8] dark:hover:border-[#9B8CFF]/60 dark:hover:text-[#F4F3FF]"
                aria-label="Settings shortcut"
                title="Settings"
              >
                <Settings className="h-[18px] w-[18px]" />
              </Link>

              {/* Notifications Dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setProfileOpen(false);
                  }}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-[#77778E] hover:border-primary-300 hover:text-primary-600 shadow-sm dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800 transition-all"
                  aria-label={`Notifications (${unreadNotificationsCount} unread)`}
                >
                  <Bell className="h-[18px] w-[18px]" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="animate-modal-in absolute right-0 mt-3 w-80 sm:w-96 rounded-3xl border border-white/70 bg-white/95 backdrop-blur-xl shadow-elevated dark:border-slate-700 dark:bg-slate-900/95 overflow-hidden z-40">
                    <div className="flex items-center justify-between border-b border-slate-200/70 bg-gradient-to-r from-primary-50/60 to-transparent px-4 py-3.5 dark:border-slate-800 dark:from-primary-950/30">
                      <h3 className="text-sm font-bold text-[#17172B] dark:text-white">
                        Notifications
                      </h3>
                      {unreadNotificationsCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100/80 dark:divide-slate-800">
                      {notifications.slice(0, 5).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.actionUrl) navigate(n.actionUrl);
                          }}
                          className={cn(
                            'flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-primary-50/40 dark:hover:bg-slate-800/70',
                            !n.read && 'bg-primary-50/30 dark:bg-primary-950/20'
                          )}
                        >
                          <span
                            className={cn(
                              'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                              n.read ? 'bg-slate-300 dark:bg-slate-700' : 'brand-btn-gradient shadow-sm'
                            )}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#17172B] dark:text-white truncate">
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#77778E] dark:text-slate-400 line-clamp-2">
                              {n.message}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-400">
                              {formatRelativeTime(n.createdAt)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-slate-200/70 px-4 py-2.5 text-center dark:border-slate-800">
                      <Link
                        to="/notifications"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                      >
                        View all notifications
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white/80 py-1.5 pl-1.5 pr-3 hover:border-primary-300 shadow-sm dark:border-slate-700 dark:bg-slate-800/80 dark:hover:bg-slate-800 transition-all"
                  aria-label="Open profile menu"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-xl brand-btn-gradient text-xs font-bold text-white shadow-sm">
                    {user.avatarInitials}
                  </div>
                  <span className="hidden sm:block text-sm font-semibold text-[#17172B] dark:text-slate-200 max-w-[140px] truncate">
                    {user.fullName}
                  </span>
                </button>

                {profileOpen && (
                  <div className="animate-modal-in absolute right-0 mt-3 w-56 rounded-3xl border border-white/70 bg-white/95 backdrop-blur-xl py-2 shadow-elevated dark:border-slate-700 dark:bg-slate-900/95 z-40">
                    <div className="border-b border-slate-100 px-4 pb-2.5 pt-1.5 dark:border-slate-800">
                      <p className="text-sm font-bold text-[#17172B] dark:text-white truncate">
                        {user.fullName}
                      </p>
                      <p className="text-xs text-[#77778E] dark:text-slate-400 truncate">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      to="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#17172B] hover:bg-primary-50/50 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <UserIcon className="h-4 w-4 text-primary-600" />
                      Profile & Settings
                    </Link>
                    <Link
                      to="/notifications"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#17172B] hover:bg-primary-50/50 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Bell className="h-4 w-4 text-primary-600" />
                      Notifications
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-[#EF4444] hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1400px] w-full mx-auto">
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>

      {/* Global Command / Search Palette */}
      <CommandPalette isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Scroll-to-Top Floating Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="animate-fade-up fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-2xl brand-btn-gradient text-white shadow-float transition-transform hover:-translate-y-0.5"
          aria-label="Scroll to top"
          title="Back to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
};
