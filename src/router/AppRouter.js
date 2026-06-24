import React, { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Loader from '../components/ui/Loader';
import { useAuth } from '../store/AuthContext';

const POSPage = lazy(() => import('../features/pos/pages/POSPage'));
const ProductsPage = lazy(() => import('../features/products/pages/ProductsPage'));
const CustomersPage = lazy(() => import('../features/customers/pages/CustomersPage'));
const DebtPage = lazy(() => import('../features/debts/pages/DebtPage'));
const EmployeesPage = lazy(() => import('../features/employees/pages/EmployeesPage'));
const DashboardPage = lazy(() => import('../features/dashboard/pages/DashboardPage'));
const ReportsPage = lazy(() => import('../features/reports/pages/ReportsPage'));
const InvoicesPage = lazy(() => import('../features/pos/pages/InvoicesPage'));
const SettingsPage = lazy(() => import('../features/settings/pages/SettingsPage'));
const SuppliersPage = lazy(() => import('../features/suppliers/pages/SuppliersPage'));

function PageLoader() {
  const { t } = useTranslation();
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
      <Loader size="lg" text={t('common.loading')} />
    </div>
  );
}

function AppRouter() {
  const { isManager } = useAuth();
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={isManager ? <DashboardPage /> : <Navigate to="/pos" replace />} />
          <Route path="pos" element={<POSPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="debts" element={<DebtPage />} />
          <Route path="employees" element={isManager ? <EmployeesPage /> : <Navigate to="/pos" replace />} />
          <Route path="reports" element={isManager ? <ReportsPage /> : <Navigate to="/pos" replace />} />
          <Route path="invoices" element={isManager ? <InvoicesPage /> : <Navigate to="/pos" replace />} />
          <Route path="settings" element={isManager ? <SettingsPage /> : <Navigate to="/pos" replace />} />
          <Route path="suppliers" element={<SuppliersPage />} />
          <Route path="*" element={<Navigate to="/pos" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default AppRouter;
