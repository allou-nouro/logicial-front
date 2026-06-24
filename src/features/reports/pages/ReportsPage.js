import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FiPieChart, FiFileText, FiPackage, FiUsers, FiDollarSign, FiPrinter } from 'react-icons/fi';
import PageHeader from '../../../components/layout/PageHeader';
import Tabs from '../../../components/ui/Tabs';
import Card from '../../../components/ui/Card';
import Table from '../../../components/ui/Table';
import Button from '../../../components/ui/Button';
import { useData } from '../../../store/DataContext';
import { useSettings } from '../../../store/SettingsContext';
import { printReport } from '../../../utils/printReport';
import '../styles/ReportsPage.css';

function ReportsPage() {
  const { t, i18n } = useTranslation();
  const { products, invoices, debtInvoices, employees, customers } = useData();
  const { settings, formatCurrency } = useSettings();
  const [activeTab, setActiveTab] = useState('sales');

  const tabs = [
    { value: 'sales', label: t('reports.salesReport') },
    { value: 'products', label: t('reports.productsReport') },
    { value: 'inventory', label: t('reports.stockReport') },
    { value: 'debts', label: t('reports.debtReport') },
    { value: 'employees', label: t('reports.employeesReport') },
  ];

  const salesReport = useMemo(() => {
    const totalSales = invoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalInvoices = invoices.length;
    const avgOrder = totalInvoices > 0 ? totalSales / totalInvoices : 0;
    const todaySales = invoices.filter((i) => i.date === new Date().toISOString().split('T')[0])
      .reduce((sum, inv) => sum + inv.total, 0);

    return { totalSales, totalInvoices, avgOrder, todaySales };
  }, [invoices]);

  const productReport = useMemo(() => {
    return products.sort((a, b) => b.sellPrice - a.sellPrice);
  }, [products]);

  const inventoryReport = useMemo(() => {
    const lowStock = products.filter((p) => p.stock < 10);
    const outOfStock = products.filter((p) => p.stock === 0);
    return { lowStock, outOfStock, totalStock: products.reduce((s, p) => s + p.stock, 0) };
  }, [products]);

  const debtsReport = useMemo(() => {
    const totalDebt = debtInvoices.reduce((sum, inv) => sum + inv.remaining, 0);
    const unpaidCount = debtInvoices.filter((i) => i.status === 'unpaid').length;
    return { totalDebt, unpaidCount, totalInvoices: debtInvoices.length };
  }, [debtInvoices]);

  const empReport = useMemo(() => {
    return employees.map((emp) => ({
      ...emp,
      totalSales: invoices.filter((i) => i.employee === emp.name).reduce((s, i) => s + i.total, 0),
      invoicesCount: invoices.filter((i) => i.employee === emp.name).length,
    }));
  }, [employees, invoices]);

  const productColumns = [
    { accessor: 'name', header: t('reports.productName') },
    { accessor: 'category', header: t('reports.category') },
    { accessor: 'barcode', header: t('reports.barcode') },
    { header: t('reports.sellPrice'), render: (item) => formatCurrency(item.sellPrice) },
    { header: t('reports.buyPrice'), render: (item) => formatCurrency(item.buyPrice) },
    { accessor: 'stock', header: t('reports.stock') },
  ];

  const empColumns = [
    { accessor: 'name', header: t('reports.employeeName') },
    { accessor: 'invoicesCount', header: t('reports.invoiceCount2') },
    { header: t('reports.totalSales2'), render: (item) => formatCurrency(item.totalSales) },
  ];

  const handlePrint = () => {
    printReport({
      totalSales: salesReport.totalSales,
      totalInvoices: salesReport.totalInvoices,
      avgOrder: salesReport.avgOrder,
      todaySales: salesReport.todaySales,
      invoices,
      products,
      lowStock: inventoryReport.lowStock,
      outOfStock: inventoryReport.outOfStock,
      totalStock: inventoryReport.totalStock,
      totalDebt: debtsReport.totalDebt,
      totalInvoices: debtsReport.totalInvoices,
      unpaidCount: debtsReport.unpaidCount,
      debtInvoices,
      employees,
      empReport,
    }, settings, formatCurrency, t, activeTab);
  };

  return (
    <div className="page animate-fade-in" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <PageHeader
        title={t('reports.title')}
        subtitle={t('reports.subtitle')}
        actions={
          <Button variant="secondary" icon={<FiPrinter />} onClick={handlePrint}>
            {t('reports.print')}
          </Button>
        }
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <div className="reports-content mt-6">
        {activeTab === 'sales' && (
          <div className="report-section">
            <div className="report-summary-cards">
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.totalSales')}</span>
                <span className="report-summary-value">{formatCurrency(salesReport.totalSales)}</span>
              </Card>
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.invoiceCount')}</span>
                <span className="report-summary-value">{salesReport.totalInvoices}</span>
              </Card>
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.averageInvoice')}</span>
                <span className="report-summary-value">{formatCurrency(salesReport.avgOrder)}</span>
              </Card>
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.todaySales')}</span>
                <span className="report-summary-value">{formatCurrency(salesReport.todaySales)}</span>
              </Card>
            </div>

            <Card className="mt-4">
              <div className="section-header">
                <h3>{t('reports.salesInvoices')}</h3>
              </div>
              <Table
                columns={[
                  { accessor: 'invoiceNumber', header: t('reports.invoiceNumber') },
                  { accessor: 'date', header: t('reports.date') },
                  { accessor: 'employee', header: t('reports.employee') },
                  { header: t('reports.total'), render: (item) => formatCurrency(item.total) },
                ]}
                data={invoices}
                emptyText={t('reports.noInvoices')}
                keyExtractor={(item) => item.id}
              />
            </Card>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="report-section">
            <div className="report-summary-cards">
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.totalProducts')}</span>
                <span className="report-summary-value">{products.length}</span>
              </Card>
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.highestPrice')}</span>
                <span className="report-summary-value">
                  {formatCurrency(Math.max(...products.map((p) => p.sellPrice)))}
                </span>
              </Card>
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.lowestPrice')}</span>
                <span className="report-summary-value">
                  {formatCurrency(Math.min(...products.map((p) => p.sellPrice)))}
                </span>
              </Card>
            </div>
            <Card className="mt-4">
              <div className="section-header">
                <h3>{t('reports.productList')}</h3>
              </div>
              <Table
                columns={productColumns}
                data={productReport}
                emptyText={t('reports.noProducts')}
                keyExtractor={(item) => item.id}
              />
            </Card>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="report-section">
            <div className="report-summary-cards">
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.totalStock')}</span>
                <span className="report-summary-value">{inventoryReport.totalStock}</span>
              </Card>
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.lowStock')}</span>
                <span className="report-summary-value text-warning">{inventoryReport.lowStock.length}</span>
              </Card>
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.outOfStock')}</span>
                <span className="report-summary-value text-error">{inventoryReport.outOfStock.length}</span>
              </Card>
            </div>
            <Card className="mt-4">
              <div className="section-header">
                <h3>{t('reports.lowStockProducts')}</h3>
              </div>
              <Table
                columns={productColumns}
                data={inventoryReport.lowStock}
                emptyText={t('reports.allAvailable')}
                keyExtractor={(item) => item.id}
              />
            </Card>
          </div>
        )}

        {activeTab === 'debts' && (
          <div className="report-section">
            <div className="report-summary-cards">
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.totalDebt')}</span>
                <span className="report-summary-value text-warning">{formatCurrency(debtsReport.totalDebt)}</span>
              </Card>
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.debtInvoices')}</span>
                <span className="report-summary-value">{debtsReport.totalInvoices}</span>
              </Card>
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.unpaid')}</span>
                <span className="report-summary-value text-error">{debtsReport.unpaidCount}</span>
              </Card>
            </div>
            <Card className="mt-4">
              <div className="section-header">
                <h3>{t('reports.debtInvoicesTable')}</h3>
              </div>
              <Table
                columns={[
                  { accessor: 'invoiceNumber', header: t('reports.invoiceNumber2') },
                  { accessor: 'customer', header: t('reports.customer') },
                  { accessor: 'date', header: t('reports.date2') },
                  { header: t('reports.total'), render: (item) => formatCurrency(item.total) },
                  { header: t('reports.remaining'), render: (item) => formatCurrency(item.remaining) },
                ]}
                data={debtInvoices}
                emptyText={t('reports.noDebts')}
                keyExtractor={(item) => item.id}
              />
            </Card>
          </div>
        )}

        {activeTab === 'employees' && (
          <div className="report-section">
            <div className="report-summary-cards">
              <Card className="report-summary-card">
                <span className="report-summary-label">{t('reports.employeeCount')}</span>
                <span className="report-summary-value">{employees.length}</span>
              </Card>
            </div>
            <Card className="mt-4">
              <div className="section-header">
                <h3>{t('reports.employeePerformance')}</h3>
              </div>
              <Table
                columns={empColumns}
                data={empReport}
                emptyText={t('reports.noEmployees')}
                keyExtractor={(item) => item.id}
              />
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportsPage;
