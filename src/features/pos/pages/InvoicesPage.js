import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FiFileText, FiSearch } from 'react-icons/fi';
import PageHeader from '../../../components/layout/PageHeader';
import Table from '../../../components/ui/Table';
import Pagination from '../../../components/ui/Pagination';
import Badge from '../../../components/ui/Badge';
import SearchInput from '../../../components/ui/SearchInput';
import Tabs from '../../../components/ui/Tabs';
import { useData } from '../../../store/DataContext';
import { useSettings } from '../../../store/SettingsContext';
import './InvoicesPage.css';

const PAGE_SIZE = 10;

function InvoicesPage() {
  const { t, i18n } = useTranslation();
  const { invoices, debtInvoices } = useData();
  const { formatCurrency } = useSettings();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const statusMap = {
    cash: { label: t('invoices.cash'), variant: 'success' },
    debt: { label: t('invoices.debt'), variant: 'warning' },
  };

  const tabs = [
    { value: 'all', label: t('invoices.all') },
    { value: 'cash', label: t('invoices.cash') },
    { value: 'debt', label: t('invoices.debt') },
  ];

  const allInvoices = useMemo(() => {
    const cash = invoices.map((inv) => ({ ...inv, type: 'cash' }));
    const debt = debtInvoices.map((inv) => ({ ...inv, type: 'debt' }));
    return [...cash, ...debt].filter((inv) =>
      !search ||
      inv.invoiceNumber.includes(search) ||
      inv.employee?.includes(search) ||
      inv.customer?.includes(search)
    );
  }, [invoices, debtInvoices, search]);

  const filteredInvoices = useMemo(() => {
    if (activeTab === 'all') return allInvoices;
    return allInvoices.filter((inv) => inv.type === activeTab);
  }, [allInvoices, activeTab]);

  const totalPages = Math.ceil(filteredInvoices.length / PAGE_SIZE);
  const paginatedInvoices = filteredInvoices.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const columns = [
    { accessor: 'invoiceNumber', header: t('invoices.invoiceNumber'), sortable: true },
    { accessor: 'date', header: t('invoices.date'), sortable: true },
    { accessor: 'time', header: t('invoices.time'), sortable: true },
    { accessor: 'employee', header: t('invoices.employee'), sortable: true },
    {
      accessor: 'customer',
      header: t('invoices.customer'),
      render: (item) => item.customer || '-',
    },
    {
      accessor: 'total',
      header: t('invoices.total'),
      sortable: true,
      render: (item) => formatCurrency(item.total),
    },
    {
      accessor: 'type',
      header: t('invoices.type'),
      render: (item) => {
        const s = statusMap[item.type] || { label: item.type, variant: 'default' };
        return <Badge variant={s.variant}>{s.label}</Badge>;
      },
    },
  ];

  return (
    <div className="page animate-fade-in" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <PageHeader
        title={t('invoices.title')}
        subtitle={t('invoices.subtitle')}
        icon={<FiFileText />}
      />

      <div className="invoices-toolbar">
        <SearchInput
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          onClear={() => { setSearch(''); setCurrentPage(1); }}
          placeholder={t('invoices.searchPlaceholder')}
        />
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <Table
        columns={columns}
        data={paginatedInvoices}
        emptyText={t('invoices.empty')}
        keyExtractor={(item) => item.id}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        total={filteredInvoices.length}
      />
    </div>
  );
}

export default InvoicesPage;
