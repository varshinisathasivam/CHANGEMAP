import React from 'react';
import { cn } from '@/utils/cn';

interface LogoProps {
  className?: string;
  compact?: boolean;
  darkText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className, compact = false, darkText = true }) => {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl brand-btn-gradient text-white shadow-glow">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="6" cy="6" r="2.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="18" cy="6" r="2.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="18" r="2.5" fill="currentColor" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8.2 7.4L10.8 15.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M15.8 7.4L13.2 15.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M8.5 6H15.5" stroke="currentColor" strokeWidth="1.75" strokeDasharray="2 2" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              'text-[16px] font-extrabold tracking-tight',
              darkText ? 'text-[#17172B] dark:text-white' : 'text-white'
            )}
          >
            CHANGE<span className="gradient-text">MAP</span>
          </span>
          <span className="text-[10px] font-semibold tracking-wider uppercase text-[#77778E] dark:text-slate-400 mt-0.5">
            Life Change Planner
          </span>
        </div>
      )}
    </div>
  );
};
