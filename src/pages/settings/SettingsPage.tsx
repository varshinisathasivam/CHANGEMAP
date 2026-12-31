import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Database,
  Download,
  LogOut,
  Monitor,
  Moon,
  RotateCcw,
  Shield,
  Sliders,
  Sun,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, PageHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/Modal';
import {
  changePasswordSchema,
  ChangePasswordFormValues,
  profileSchema,
  ProfileFormValues,
} from '@/schemas/auth';

type SettingsTab = 'profile' | 'preferences' | 'security' | 'data';

export const SettingsPage: React.FC = () => {
  const {
    user,
    updateProfile,
    preferences,
    resolvedTheme,
    updatePreferences,
    logout,
    exportUserData,
    resetDemoData,
    deleteAccountDemo,
    pushToast,
  } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone ?? '',
      location: user.location ?? '',
      bio: user.bio ?? '',
    },
  });

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmNewPassword: '' },
  });

  const onSaveProfile = (data: ProfileFormValues) => {
    updateProfile(data);
  };

  const onChangePassword = () => {
    passwordForm.reset();
    pushToast(
      'Password update simulated',
      'success',
      'In production, this calls the Spring Security password update endpoint.'
    );
  };

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'preferences', label: 'Preferences', icon: Sliders },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'data', label: 'Data Management', icon: Database },
  ];

  return (
    <div className="max-w-5xl space-y-6">
      <PageHeader
        title="Settings & Profile"
        description="Manage your profile details, notification and theme preferences, security controls, and local demo data."
      />

      <div className="grid gap-6 md:grid-cols-12">
        <nav className="md:col-span-3 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="md:col-span-9 space-y-5">
          {activeTab === 'profile' && (
            <Card>
              <div className="flex items-center gap-4 border-b border-slate-100 pb-5 mb-5 dark:border-slate-800">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-700 text-lg font-bold text-white">
                  {user.avatarInitials}
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {user.fullName}
                  </h2>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
              </div>

              <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Full name
                    </label>
                    <input
                      type="text"
                      {...profileForm.register('fullName')}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    {profileForm.formState.errors.fullName && (
                      <p className="mt-1 text-xs text-red-600">{profileForm.formState.errors.fullName.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Email address
                    </label>
                    <input
                      type="email"
                      {...profileForm.register('email')}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    {profileForm.formState.errors.email && (
                      <p className="mt-1 text-xs text-red-600">{profileForm.formState.errors.email.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Contact note (optional, masked)
                    </label>
                    <input
                      type="text"
                      {...profileForm.register('phone')}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      {...profileForm.register('location')}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Short bio
                  </label>
                  <textarea
                    rows={3}
                    {...profileForm.register('bio')}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit">Save Profile</Button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === 'preferences' && (
            <Card className="space-y-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Notification Preferences
                </h2>
                <div className="mt-4 space-y-3">
                  {[
                    { key: 'emailReminders', label: 'Upcoming task email reminders' },
                    { key: 'deadlineAlerts', label: 'Overdue deadline alerts' },
                    { key: 'blockedTaskAlerts', label: 'Blocked dependency warnings' },
                    { key: 'weeklySummary', label: 'Weekly transition progress digest' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-800 cursor-pointer"
                    >
                      <span className="text-slate-700 dark:text-slate-200">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={preferences[item.key as keyof typeof preferences] as boolean}
                        onChange={(e) =>
                          updatePreferences({ [item.key]: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-primary-700"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 dark:border-white/10">
                <h2 className="text-base font-semibold text-[#17172B] dark:text-[#F4F3FF]">
                  Appearance & Theme
                </h2>
                <p className="mt-1 text-xs text-[#77778E] dark:text-[#A2A1B8]">
                  Currently rendering <strong className="capitalize text-[#17172B] dark:text-[#F4F3FF]">{resolvedTheme}</strong> mode. Saved automatically in your browser.
                </p>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {(
                    [
                      { id: 'light', label: 'Light', Icon: Sun },
                      { id: 'dark', label: 'Dark', Icon: Moon },
                      { id: 'system', label: 'System', Icon: Monitor },
                    ] as const
                  ).map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => updatePreferences({ theme: id })}
                      aria-pressed={preferences.theme === id}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-sm font-semibold transition-all ${
                        preferences.theme === id
                          ? 'brand-btn-gradient border-transparent text-white shadow-glow'
                          : 'border-slate-200 bg-white text-[#77778E] hover:border-primary-300 hover:text-[#17172B] dark:border-white/10 dark:bg-[#20243A] dark:text-[#A2A1B8] dark:hover:text-[#F4F3FF]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'security' && (
            <div className="space-y-5">
              <Card>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Change Password
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Demo UI only — passwords are never persisted locally.
                </p>
                <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="mt-4 space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Current password
                    </label>
                    <input
                      type="password"
                      {...passwordForm.register('currentPassword')}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    {passwordForm.formState.errors.currentPassword && (
                      <p className="mt-1 text-xs text-red-600">
                        {passwordForm.formState.errors.currentPassword.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      New password
                    </label>
                    <input
                      type="password"
                      {...passwordForm.register('newPassword')}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    {passwordForm.formState.errors.newPassword && (
                      <p className="mt-1 text-xs text-red-600">
                        {passwordForm.formState.errors.newPassword.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Confirm new password
                    </label>
                    <input
                      type="password"
                      {...passwordForm.register('confirmNewPassword')}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    {passwordForm.formState.errors.confirmNewPassword && (
                      <p className="mt-1 text-xs text-red-600">
                        {passwordForm.formState.errors.confirmNewPassword.message}
                      </p>
                    )}
                  </div>
                  <Button type="submit">Update Password</Button>
                </form>
              </Card>

              <Card className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Sign out of session
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Return to the login page while keeping your non-sensitive demo plans.
                  </p>
                </div>
                <Button
                  variant="outline"
                  leftIcon={<LogOut className="h-4 w-4" />}
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                >
                  Logout
                </Button>
              </Card>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-4">
              <Card className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Export your planning data
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Download your plans, tasks, and activity log as a JSON file.
                  </p>
                </div>
                <Button
                  variant="outline"
                  leftIcon={<Download className="h-4 w-4" />}
                  onClick={exportUserData}
                >
                  Export JSON
                </Button>
              </Card>

              <Card className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Reset demo dataset
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Restore the default sample plans, tasks, and notifications.
                  </p>
                </div>
                <Button
                  variant="outline"
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={() => setConfirmResetOpen(true)}
                >
                  Reset Data
                </Button>
              </Card>

              <Card className="border-red-200 bg-red-50/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 dark:border-red-900 dark:bg-red-950/20">
                <div>
                  <h3 className="text-sm font-semibold text-red-800 dark:text-red-300">
                    Delete local account & data
                  </h3>
                  <p className="text-xs text-red-700/80 dark:text-red-400 mt-0.5">
                    Clears all localStorage demo records and signs you out.
                  </p>
                </div>
                <Button
                  variant="danger"
                  leftIcon={<Trash2 className="h-4 w-4" />}
                  onClick={() => setConfirmDeleteOpen(true)}
                >
                  Delete Account
                </Button>
              </Card>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={resetDemoData}
        title="Reset demo data?"
        message="This will replace your current local plans and notifications with the original sample dataset."
        confirmLabel="Reset Demo Data"
        variant="primary"
      />

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          deleteAccountDemo();
          navigate('/');
        }}
        title="Delete local demo account?"
        message="This action clears your saved local demo profile, plans, drafts, and notifications from this browser."
        confirmLabel="Delete Account"
        variant="danger"
      />
    </div>
  );
};
