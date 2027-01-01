import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/modules/auth/AuthContext';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/lib/theme';

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/lancamentos', label: 'Lançamentos' },
  { to: '/contas', label: 'Contas' },
  { to: '/cartoes', label: 'Cartões' },
  { to: '/metas', label: 'Metas' },
  { to: '/dividas', label: 'Dívidas' },
  { to: '/investimentos', label: 'Investimentos' },
  { to: '/simuladores', label: 'Simuladores' },
  { to: '/relatorios', label: 'Relatórios' },
];

export function Layout() {
  const { signOut } = useAuth();
  const { tema, alternarTema } = useTheme();

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="text-lg font-semibold text-prospera-700 dark:text-prospera-400">Próspera</span>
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
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-prospera-100 text-prospera-700 dark:bg-prospera-900/40 dark:text-prospera-300'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                }`
              }
            >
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
