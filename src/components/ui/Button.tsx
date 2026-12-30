import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

const variantClasses: Record<Variant, string> = {
  primary: 'bg-prospera-600 text-white hover:bg-prospera-700 disabled:bg-prospera-300',
  secondary: 'bg-white text-prospera-700 border border-prospera-300 hover:bg-prospera-50',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-100',
};

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed ${variantClasses[variant]} ${className}`}
      {...props}
    />
  );
}
