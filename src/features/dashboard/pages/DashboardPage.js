import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FiDollarSign,
  FiShoppingCart,
  FiFileText,
  FiTrendingUp,
  FiUsers,
  FiPackage,
  FiAlertTriangle,
  FiBarChart2,
} from 'react-icons/fi';
import StatCard from '../../../components/ui/StatCard';
import Card from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import { useData } from '../../../store/DataContext';
import { useSettings } from '../../../store/SettingsContext';
import '../styles/DashboardPage.css';

function DashboardPage() {
  const { t ,i18n } = useTranslation();
  const { products, invoices, debtInvoices, customers, employees } = useData();
  const { formatCurrency } = useSettings();

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayInvoices = invoices.filter((inv) => inv.date === today);
    const todaySales = todayInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalDebt = debtInvoices.reduce((sum, inv) => sum + inv.remaining, 0);
    const totalProfit = invoices.reduce((sum, inv) => sum + inv.total * 0.2, 0);
    const currentLanguage = i18n.language;  
    return {
      todaySales,
      todayInvoicesCount: todayInvoices.length,
      totalInvoices: invoices.length,
      totalProfit,
      totalDebt,
      debtCustomers: customers.length,
      totalProducts: products.length,
      totalEmployees: employees.length,
    };
  }, [invoices, debtInvoices, customers, products, employees]);

  const topProducts = useMemo(() => {
    return products.slice(0, 5).map((p) => ({
      ...p,
      salesCount: Math.floor(Math.random() * 50) + 10,
    })).sort((a, b) => b.salesCount - a.salesCount);
  }, [products]);

  const lowStockProducts = useMemo(() => {
    return products.filter((p) => p.stock < 10).sort((a, b) => a.stock - b.stock).slice(0, 5);
  }, [products]);

  return (
    <div className="page animate-fade-in" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}      >
      <div className="dashboard-header">
        <div>
          <h2>{t('dashboard.title')}</h2>
          <p className="text-secondary text-sm">{t('dashboard.subtitle')}</p>
        </div>
      </div>

      <div className="dashboard-stats-grid">
        <StatCard title={t('dashboard.todaySales')} value={formatCurrency(stats.todaySales)} icon={<FiDollarSign />} color="primary" />
        <StatCard title={t('dashboard.todayInvoices')} value={stats.todayInvoicesCount} icon={<FiFileText />} color="info" />
        <StatCard title={t('dashboard.totalInvoices')} value={stats.totalInvoices} icon={<FiShoppingCart />} color="success" />
        <StatCard title={t('dashboard.estimatedProfit')} value={formatCurrency(stats.totalProfit)} icon={<FiTrendingUp />} color="primary" />
        <StatCard title={t('dashboard.totalDebt')} value={formatCurrency(stats.totalDebt)} icon={<FiAlertTriangle />} color="warning" />
        <StatCard title={t('dashboard.debtorCustomers')} value={stats.debtCustomers} icon={<FiUsers />} color="danger" />
        <StatCard title={t('dashboard.products')} value={stats.totalProducts} icon={<FiPackage />} color="info" />
        <StatCard title={t('dashboard.employees')} value={stats.totalEmployees} icon={<FiUsers />} color="success" />
      </div>

      <div className="dashboard-grid">
        <Card className="dashboard-section">
          <div className="section-header">
            <h3>{t('dashboard.bestSelling')}</h3>
            <FiBarChart2 className="text-tertiary" />
          </div>
          <div className="dashboard-list">
            {topProducts.map((product, idx) => (
              <div key={product.id} className="dashboard-list-item">
                <div className="dashboard-list-rank">#{idx + 1}</div>
                <div className="dashboard-list-info">
                  <span className="font-medium">{product.name}</span>
                  <span className="text-xs text-tertiary">{product.category}</span>
                </div>
                <Badge variant="primary">{product.salesCount} {t('dashboard.sales')}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="dashboard-section">
          <div className="section-header">
            <h3>{t('dashboard.lowStock')}</h3>
            <FiAlertTriangle className="text-warning" />
          </div>
          <div className="dashboard-list">
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-tertiary text-center py-4">{t('dashboard.allAvailable')}</p>
            ) : (
              lowStockProducts.map((product) => (
                <div key={product.id} className="dashboard-list-item">
                  <div className="dashboard-list-info">
                    <span className="font-medium">{product.name}</span>
                    <span className="text-xs text-tertiary">{product.category}</span>
                  </div>
                  <Badge variant="danger">{product.stock} {t('dashboard.remaining')}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="dashboard-section dashboard-section-full">
          <div className="section-header">
            <h3>{t('dashboard.latestInvoices')}</h3>
            <FiFileText className="text-tertiary" />
          </div>
          <div className="dashboard-list">
            {invoices.slice(-5).reverse().map((inv) => (
              <div key={inv.id} className="dashboard-list-item">
                <div className="dashboard-list-info">
                  <span className="font-medium">{inv.invoiceNumber}</span>
                  <span className="text-xs text-tertiary">{inv.date} - {inv.employee}</span>
                </div>
                <span className="font-semibold">{formatCurrency(inv.total)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default DashboardPage;
