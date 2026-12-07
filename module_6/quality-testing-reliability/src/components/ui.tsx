import { cva } from 'class-variance-authority';
import clsx from 'clsx';
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-55',
  {
    variants: {
      variant: {
        primary: 'bg-blue-600 text-white hover:bg-blue-700',
        secondary: 'bg-slate-200 text-slate-900 hover:bg-slate-300',
        danger: 'bg-red-100 text-red-700 hover:bg-red-200',
        ghost:
          'border border-slate-300 bg-transparent text-blue-700 hover:bg-slate-50',
      },
      size: {
        sm: 'px-2 py-1 text-sm',
        md: 'px-3 py-2',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
}

export function Button({
  variant,
  size,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export function Badge({
  children,
  tone = 'info',
}: {
  children: ReactNode;
  tone?: 'info' | 'success' | 'warning' | 'danger';
}) {
  const classes = {
    info: 'badge-info',
    success: 'badge-success',
    warning: 'badge-draft',
    danger: 'badge-error',
  } as const;
  return <span className={`badge ${classes[tone]}`}>{children}</span>;
}

export function StatePanel({
  title,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { title: string }) {
  return (
    <div className="state-panel" {...props}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
