import type { SelectHTMLAttributes } from 'react';

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-prospera-500 focus:ring-1 focus:ring-prospera-500 dark:border-gray-700 dark:bg-gray-900 ${className}`}
      {...props}
    />
  );
}
