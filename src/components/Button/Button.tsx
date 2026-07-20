import type { ComponentPropsWithRef } from 'react';

type ButtonColor = 'neutral' | 'primary' | 'secondary' | 'accent' | 'ghost' | 'info' | 'success' | 'warning' | 'error';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';
type ButtonVariant = 'outline' | 'link' | 'round';

export type ButtonProps = Omit<ComponentPropsWithRef<'button'>, 'color'> & {
  color?: ButtonColor;
  size?: ButtonSize;
  variant?: ButtonVariant;
  active?: boolean;
  fullWidth?: boolean;
};

/* Full class names (instead of `btn-${color}`) so the Tailwind scanner emits them */
const colorClasses: Record<ButtonColor, string> = {
  neutral: 'btn-neutral',
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  accent: 'btn-accent',
  ghost: 'btn-ghost',
  info: 'btn-info',
  success: 'btn-success',
  warning: 'btn-warning',
  error: 'btn-error',
};

const sizeClasses: Record<ButtonSize, string> = {
  xs: 'btn-xs',
  sm: 'btn-sm',
  md: 'btn-md',
  lg: 'btn-lg',
};

const variantClasses: Record<ButtonVariant, string> = {
  outline: 'btn-outline',
  link: 'btn-link',
  round: 'btn-circle',
};

export default function Button({ color, size, variant, active, fullWidth, className, children, ...rest }: ButtonProps) {
  const classes = [
    'btn',
    color && colorClasses[color],
    size && sizeClasses[size],
    variant && variantClasses[variant],
    active && 'btn-active',
    fullWidth && 'btn-block',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
