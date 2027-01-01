import { useEffect, useState } from 'react';

export type Tema = 'claro' | 'escuro';

const CHAVE_STORAGE = 'prospera-tema';

function temaInicial(): Tema {
  try {
    const salvo = localStorage.getItem(CHAVE_STORAGE);
    if (salvo === 'claro' || salvo === 'escuro') return salvo;
  } catch {
    // localStorage indisponível (ex: modo privado) — ignora e usa preferência do sistema
  }
  const prefereEscuro = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return prefereEscuro ? 'escuro' : 'claro';
}

function aplicarTema(tema: Tema) {
  document.documentElement.classList.toggle('dark', tema === 'escuro');
}

/** Hook de tema claro/escuro, persistido em localStorage e aplicado via classe `dark` no <html>. */
export function useTheme() {
  const [tema, setTema] = useState<Tema>(temaInicial);

  useEffect(() => {
    aplicarTema(tema);
    try {
      localStorage.setItem(CHAVE_STORAGE, tema);
    } catch {
      // segue sem persistir
    }
  }, [tema]);

  const alternarTema = () => setTema((t) => (t === 'escuro' ? 'claro' : 'escuro'));

  return { tema, alternarTema };
}
