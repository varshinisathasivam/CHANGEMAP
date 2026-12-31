import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PAD_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  className,
  children,
  ...rest
}) => {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/80 bg-white/90 backdrop-blur-lg shadow-soft transition-all duration-300 dark:border-white/10 dark:bg-[#171A2B]/90',
        PAD_MAP[padding],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
};

export const PageHeader: React.FC<{
  title: string;
  description?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}> = ({ title, description, actions, badge }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 animate-fade-up">
    <div>
      <div className="flex items-center gap-2.5 flex-wrap">
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#17172B] dark:text-[#F4F3FF]">
          {title}
        </h1>
        {badge}
      </div>
      {description && (
        <p className="mt-1.5 text-sm text-[#77778E] dark:text-[#A2A1B8] max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
    {actions && <div className="flex items-center gap-2.5 flex-wrap shrink-0">{actions}</div>}
  </div>
);
