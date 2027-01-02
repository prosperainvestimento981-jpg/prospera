import { useEffect, useRef, useState } from 'react';

interface HelpTooltipProps {
  titulo: string;
  children: React.ReactNode;
}

/**
 * Botão "?" que abre um balão explicando, em linguagem simples, como usar a página/seção atual.
 * Fecha ao clicar fora, pressionar Esc, ou clicar no próprio botão de novo.
 */
export function HelpTooltip({ titulo, children }: HelpTooltipProps) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    function aoClicarFora(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    }
    function aoPressionarTecla(e: KeyboardEvent) {
      if (e.key === 'Escape') setAberto(false);
    }
    document.addEventListener('mousedown', aoClicarFora);
    document.addEventListener('keydown', aoPressionarTecla);
    return () => {
      document.removeEventListener('mousedown', aoClicarFora);
      document.removeEventListener('keydown', aoPressionarTecla);
    };
  }, [aberto]);

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-label={`Como usar: ${titulo}`}
        aria-expanded={aberto}
        className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-300 text-xs font-semibold text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
      >
        ?
      </button>
      {aberto && (
        <div
          role="tooltip"
          className="absolute right-0 top-8 z-20 w-72 rounded-xl border border-gray-200 bg-white p-4 text-sm shadow-lg dark:border-gray-700 dark:bg-gray-900 sm:w-80"
        >
          <p className="mb-2 font-semibold text-prospera-700 dark:text-prospera-400">{titulo}</p>
          <div className="space-y-2 text-gray-600 dark:text-gray-300">{children}</div>
        </div>
      )}
    </div>
  );
}
