import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Info, Lock, Mail } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { loginSchema, LoginFormValues } from '@/schemas/auth';
import { useApp } from '@/context/AppContext';
import { DEMO_USER } from '@/services/mock/mockData';

export const LoginPage: React.FC = () => {
  const { loginDemo, pushToast } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setAuthError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 450));
      loginDemo(data.email, data.rememberMe);
      navigate('/dashboard', { replace: true });
    } catch {
      setAuthError('Unable to sign in right now. Please try again.');
    }
  };

  const fillDemo = () => {
    setValue('email', DEMO_USER.email, { shouldValidate: true });
    setValue('password', 'DemoPass123', { shouldValidate: true });
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-[#F7F7FC] px-4 py-12 dark:bg-[#0D0F1A]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="animate-orb absolute -top-20 -right-20 h-96 w-96 rounded-full bg-primary-400/20 blur-3xl" />
        <div className="animate-orb-reverse absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-secondary-400/20 blur-3xl" />
      </div>
      <div className="relative z-10 mx-auto w-full max-w-md animate-fade-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex">
            <Logo />
          </Link>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Sign in to continue managing your life-change plans.
          </p>
        </div>

        <div className="rounded-3xl glass-panel p-6 sm:p-8 shadow-elevated">
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-3 text-xs text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span>Demo mode is active. Passwords are never stored in the browser.</span>
              <button
                type="button"
                onClick={fillDemo}
                className="ml-1 font-semibold underline hover:text-indigo-900 dark:hover:text-white"
              >
                Fill demo credentials
              </button>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs font-medium text-primary-700 hover:text-primary-800 dark:text-primary-400"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register('password')}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.password.message}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="h-4 w-4 rounded border-slate-300 text-primary-700 focus:ring-primary-600"
              />
              Remember me on this device
            </label>

            <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            Don’t have an account?{' '}
            <Link to="/register" className="font-semibold text-primary-700 hover:text-primary-800 dark:text-primary-400">
              Create one
            </Link>
          </p>
        </div>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset password"
        description="Enter your email address and we’ll preview the password reset confirmation."
        maxWidth="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!resetEmail.trim()) return;
            setForgotOpen(false);
            pushToast('Reset link simulated', 'info', `In production, a link would be sent to ${resetEmail}.`);
            setResetEmail('');
          }}
          className="space-y-4"
        >
          <input
            type="email"
            required
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setForgotOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Send reset link</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
