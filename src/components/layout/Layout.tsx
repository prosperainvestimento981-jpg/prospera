import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/modules/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/lib/theme';

const links = [
  { to: '/', label: 'Início', icon: '🏠', end: true },
  { to: '/lancamentos', label: 'Lançamentos', icon: '🧾' },
  { to: '/contas', label: 'Contas', icon: '🏦' },
  { to: '/cartoes', label: 'Cartões', icon: '💳' },
  { to: '/metas', label: 'Metas', icon: '🎯' },
  { to: '/dividas', label: 'Dívidas', icon: '⚠️' },
  { to: '/investimentos', label: 'Investimentos', icon: '📈' },
  { to: '/simuladores', label: 'Simuladores', icon: '🧮' },
  { to: '/relatorios', label: 'Relatórios', icon: '📄' },
];

export function Layout() {
  const { signOut } = useAuth();
  const { tema, alternarTema } = useTheme();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="flex items-center gap-2 text-lg font-semibold text-prospera-700 dark:text-prospera-400">
            <span aria-hidden>🌱</span> Próspera
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={alternarTema}
              aria-label={tema === 'escuro' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={tema === 'escuro' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-lg text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              {tema === 'escuro' ? '☀️' : '🌙'}
            </button>
            <Button variant="ghost" onClick={signOut}>
              Sair
            </Button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 pb-2 sm:px-4">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex shrink-0 flex-col items-center gap-0.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:flex-row sm:gap-1.5 sm:text-sm ${
                  isActive
                    ? 'bg-prospera-100 text-prospera-700 dark:bg-prospera-900/40 dark:text-prospera-300'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                }`
              }
            >
              <span aria-hidden>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
