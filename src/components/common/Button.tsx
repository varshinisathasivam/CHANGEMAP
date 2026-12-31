import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'brand-btn-gradient text-white shadow-glow border border-transparent hover:-translate-y-0.5 active:translate-y-0',
  secondary:
    'bg-secondary-500 text-white hover:bg-secondary-600 shadow-card border border-transparent hover:-translate-y-0.5 active:translate-y-0',
  outline:
    'bg-white/90 backdrop-blur text-[#17172B] border border-slate-200/90 hover:border-primary-300 hover:bg-primary-50/50 hover:text-primary-700 shadow-sm dark:bg-[#20243A] dark:text-[#F4F3FF] dark:border-white/20 dark:hover:border-[#9B8CFF] dark:hover:bg-[#2A2F4A]',
  ghost:
    'bg-transparent text-[#77778E] hover:bg-primary-50/70 hover:text-primary-700 dark:text-[#A2A1B8] dark:hover:bg-[#20243A] dark:hover:text-[#F4F3FF] border border-transparent',
  danger:
    'bg-[#EF4444] text-white hover:bg-red-600 shadow-sm border border-transparent hover:-translate-y-0.5 active:translate-y-0 dark:bg-[#FB7185] dark:text-[#0D0F1A] dark:hover:bg-rose-400',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3.5 py-1.5 text-xs font-semibold rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-sm font-semibold rounded-xl gap-2',
  lg: 'px-6 py-3 text-sm font-semibold rounded-2xl gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 whitespace-nowrap',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...rest}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
};
