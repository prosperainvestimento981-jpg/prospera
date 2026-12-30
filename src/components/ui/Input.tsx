import type { InputHTMLAttributes } from 'react';

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-prospera-500 focus:ring-1 focus:ring-prospera-500 dark:border-gray-700 dark:bg-gray-900 ${className}`}
      {...props}
    />
  );
}
