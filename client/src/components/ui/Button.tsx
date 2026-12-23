import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'success' | 'amber';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const sizeStyles = {
    xs: 'text-xs px-2 py-1 gap-1 min-h-[28px]',
    sm: 'text-xs px-2.5 py-1.5 gap-1.5 min-h-[32px]',
    md: 'text-sm px-3.5 py-2 gap-2 min-h-[36px]',
    lg: 'text-sm px-4 py-2.5 gap-2.5 min-h-[42px] font-semibold',
  };

  const variantStyles = {
    primary:
      'bg-navy-900 text-white hover:bg-navy-800 focus:ring-navy-900/20 shadow-subtle border border-navy-950/20',
    secondary:
      'bg-stone-100 text-slate-900 hover:bg-stone-200/80 focus:ring-stone-400/30 border border-stone-200',
    amber:
      'bg-amber-600 text-white hover:bg-amber-700 focus:ring-amber-600/30 shadow-subtle border border-amber-700/20',
    outline:
      'bg-white text-slate-700 hover:bg-stone-50 hover:text-slate-900 focus:ring-stone-400/20 border border-stone-200 shadow-subtle',
    danger:
      'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-600/20 shadow-subtle border border-rose-700/20',
    success:
      'bg-emerald-700 text-white hover:bg-emerald-800 focus:ring-emerald-700/20 shadow-subtle border border-emerald-800/20',
    ghost:
      'bg-transparent text-stone-600 hover:bg-stone-100/80 hover:text-slate-900 focus:ring-stone-400/20',
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}
      {children}
    </button>
  );
};
