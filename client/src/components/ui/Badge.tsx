import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'neutral'
    | 'primary'
    | 'success'
    | 'teal'
    | 'warning'
    | 'danger'
    | 'info'
    | 'purple'
    | 'outline'
    | 'struggling'
    | 'developing'
    | 'proficient'
    | 'mastered';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 font-medium leading-tight',
    md: 'text-xs px-2.5 py-0.5 font-medium leading-normal',
  };

  const variantStyles = {
    default: 'bg-stone-100 text-stone-700 border-stone-200/80',
    neutral: 'bg-stone-100 text-stone-700 border-stone-200/80',
    primary: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
    teal: 'bg-teal-50 text-teal-800 border-teal-200/70',
    warning: 'bg-amber-50 text-amber-800 border-amber-200/70',
    danger: 'bg-rose-50 text-rose-800 border-rose-200/70',
    info: 'bg-sky-50 text-sky-800 border-sky-200/70',
    purple: 'bg-purple-50 text-purple-800 border-purple-200/70',
    outline: 'bg-transparent text-stone-600 border-stone-300',
    struggling: 'bg-rose-50 text-rose-800 border-rose-200/80 font-semibold',
    developing: 'bg-amber-50 text-amber-800 border-amber-200/80 font-semibold',
    proficient: 'bg-sky-50 text-sky-800 border-sky-200/80 font-semibold',
    mastered: 'bg-emerald-50 text-emerald-800 border-emerald-200/80 font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border tracking-tight ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
