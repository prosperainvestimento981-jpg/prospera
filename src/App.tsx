import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/modules/auth/AuthContext';
import { RequireAuth } from '@/modules/auth/RequireAuth';
import { LoginPage } from '@/modules/auth/LoginPage';
import { SignupPage } from '@/modules/auth/SignupPage';
import { DashboardPage } from '@/modules/dashboard/DashboardPage';
import { Layout } from '@/components/layout/Layout';
import { AccountsPage } from '@/modules/accounts/AccountsPage';
import { TransactionsPage } from '@/modules/transactions/TransactionsPage';
import { CardsPage } from '@/modules/cards/CardsPage';
import { GoalsPage } from '@/modules/goals/GoalsPage';
import { DebtsPage } from '@/modules/debts/DebtsPage';
import { InvestmentsPage } from '@/modules/investments/InvestmentsPage';
import { SimulatorsPage } from '@/modules/simulators/SimulatorsPage';
import { ReportsPage } from '@/modules/reports/ReportsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<SignupPage />} />
          <Route
            element={
              <RequireAuth>
                <Layout />
              </RequireAuth>
            }
          >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/lancamentos" element={<TransactionsPage />} />
            <Route path="/contas" element={<AccountsPage />} />
            <Route path="/cartoes" element={<CardsPage />} />
            <Route path="/metas" element={<GoalsPage />} />
            <Route path="/dividas" element={<DebtsPage />} />
            <Route path="/investimentos" element={<InvestmentsPage />} />
            <Route path="/simuladores" element={<SimulatorsPage />} />
            <Route path="/relatorios" element={<ReportsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
