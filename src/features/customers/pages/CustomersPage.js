import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FiPlus, FiEye, FiMoreVertical, FiDollarSign, FiFileText, FiClock, FiPhone } from 'react-icons/fi';
import PageHeader from '../../../components/layout/PageHeader';
import Button from '../../../components/ui/Button';
import SearchInput from '../../../components/ui/SearchInput';
import Table from '../../../components/ui/Table';
import Pagination from '../../../components/ui/Pagination';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';
import Avatar from '../../../components/ui/Avatar';
import ViewToggle from '../../../components/ui/ViewToggle';
import { useData } from '../../../store/DataContext';
import { useNotification } from '../../../store/NotificationContext';
import { useSettings } from '../../../store/SettingsContext';
import '../styles/CustomersPage.css';

const PAGE_SIZE = 10;
const STORAGE_KEY = 'viewMode:customers';

function CustomersPage() {
  const { t, i18n } = useTranslation();
  const { customers, debtInvoices, addCustomer } = useData();
  const { success, error } = useNotification();
  const { formatCurrency } = useSettings();

  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showInvoices, setShowInvoices] = useState(null);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [formErrors, setFormErrors] = useState({});
  const [menuOpen, setMenuOpen] = useState(null);
  const [viewMode, setViewMode] = useState(() => localStorage.getItem(STORAGE_KEY) || 'table');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, viewMode);
  }, [viewMode]);

  const filteredCustomers = useMemo(() => {
    if (!search) return customers;
    return customers.filter(
      (c) => c.name.includes(search) || c.phone.includes(search)
    );
  }, [customers, search]);

  const totalPages = Math.ceil(filteredCustomers.length / PAGE_SIZE);
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleSubmit = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = t('customers.errorNameRequired');
    if (!formData.phone.trim()) errors.phone = t('customers.errorPhoneRequired');
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    addCustomer({
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      totalDebt: 0,
      invoicesCount: 0,
      lastActivity: new Date().toISOString().split('T')[0],
    });
    success(t('customers.created'));
    setShowModal(false);
    setFormData({ name: '', phone: '' });
  };

  const customerInvoices = showInvoices
    ? debtInvoices.filter((inv) => inv.customerId === showInvoices.id)
    : [];

  const columns = [
    { accessor: 'name', header: t('customers.name'), sortable: true },
    { accessor: 'phone', header: t('customers.phone'), sortable: true },
    {
      accessor: 'totalDebt',
      header: t('customers.totalDebt'),
      sortable: true,
      render: (item) => (
        <span className="text-warning font-semibold">{formatCurrency(item.totalDebt)}</span>
      ),
    },
    { accessor: 'invoicesCount', header: t('customers.invoiceCount'), sortable: true },
    { accessor: 'lastActivity', header: t('customers.lastActivity'), sortable: true },
    {
      accessor: 'actions',
      header: '',
      render: (item) => (
        <div className="cell-actions">
          <Button
            variant="ghost"
            size="sm"
            icon={<FiEye />}
            onClick={() => setShowInvoices(item)}
          />
        </div>
      ),
    },
  ];

  const statItems = [
    { key: 'totalDebt', icon: FiDollarSign, label: t('customers.totalDebt') },
    { key: 'invoicesCount', icon: FiFileText, label: t('customers.invoiceCount') },
    { key: 'lastActivity', icon: FiClock, label: t('customers.lastActivity') },
  ];

  return (
    <div className="page animate-fade-in" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <PageHeader
        title={t('customers.title')}
        subtitle={t('customers.titleCount', { count: customers.length })}
        actions={
          <Button variant="primary" icon={<FiPlus />} onClick={() => setShowModal(true)}>
            {t('customers.add')}
          </Button>
        }
      />

      <div className="customers-toolbar">
        <SearchInput
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          onClear={() => { setSearch(''); setCurrentPage(1); }}
          placeholder={t('customers.searchPlaceholder')}
        />
        <ViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'table' ? (
        <Table
          columns={columns}
          data={paginatedCustomers}
          emptyText={t('customers.empty')}
          keyExtractor={(item) => item.id}
        />
      ) : (
        <div className="customers-grid">
          {paginatedCustomers.length === 0 ? (
            <div className="customers-empty">{customers.length === 0 ? t('customers.empty') : t('customers.noResults')}</div>
          ) : (
            paginatedCustomers.map((customer) => (
              <div key={customer.id} className="customer-card">
                <div className="customer-card-top">
                  <div className="customer-card-identity">
                    <Avatar name={customer.name} size="lg" />
                    <div className="customer-card-info">
                      <h3 className="customer-card-name">{customer.name}</h3>
                      <span className="customer-card-phone">
                        <FiPhone size={12} />
                        {customer.phone}
                      </span>
                    </div>
                  </div>
                  <div className="customer-card-menu-wrapper">
                    <button
                      className="customer-card-menu-btn"
                      onClick={() => setMenuOpen(menuOpen === customer.id ? null : customer.id)}
                    >
                      <FiMoreVertical size={18} />
                    </button>
                    {menuOpen === customer.id && (
                      <div className="customer-card-dropdown">
                        <button
                          className="customer-card-dropdown-item"
                          onClick={() => { setShowInvoices(customer); setMenuOpen(null); }}
                        >
                          <FiEye size={15} />
                          {t('customers.showInvoices')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="customer-card-stats">
                  {statItems.map(({ key, icon: Icon, label }) => (
                    <div key={key} className="customer-card-stat">
                      <div className="customer-card-stat-icon">
                        <Icon size={16} />
                      </div>
                      <div className="customer-card-stat-body">
                        <span className="customer-card-stat-label">{label}</span>
                        <span className="customer-card-stat-value">
                          {key === 'totalDebt' ? formatCurrency(customer[key]) : customer[key]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        total={filteredCustomers.length}
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={t('customers.addNew')}
        size="sm"
      >
        <div className="customer-form">
          <Input
            label={t('customers.name')}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder={t('customers.namePlaceholder')}
          />
          <Input
            label={t('customers.phone')}
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            error={formErrors.phone}
            placeholder="05xxxxxxxx"
          />
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowModal(false)}>{t('common.cancel')}</Button>
            <Button variant="primary" onClick={handleSubmit}>{t('common.add')}</Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={!!showInvoices}
        onClose={() => setShowInvoices(null)}
        title={t('customers.invoicesTitle', { name: showInvoices?.name || '' })}
        size="lg"
      >
        {customerInvoices.length === 0 ? (
          <p className="text-secondary text-sm">{t('customers.noInvoices')}</p>
        ) : (
          <div className="customer-invoices">
            {customerInvoices.map((inv) => (
              <div key={inv.id} className="customer-invoice-item">
                <div className="customer-invoice-header">
                  <span className="font-medium">{inv.invoiceNumber}</span>
                  <span className="text-sm text-secondary">{inv.date} - {inv.time}</span>
                </div>
                <div className="customer-invoice-details">
                  <div>
                    <span className="text-sm text-secondary">{t('customers.invoiceTotal')}</span>
                    <span className="font-semibold">{formatCurrency(inv.total)}</span>
                  </div>
                  <div>
                    <span className="text-sm text-secondary">{t('customers.invoicePaid')}</span>
                    <span className="font-semibold text-success">{formatCurrency(inv.paid)}</span>
                  </div>
                  <div>
                    <span className="text-sm text-secondary">{t('customers.invoiceRemaining')}</span>
                    <span className={`font-semibold ${inv.remaining > 0 ? 'text-warning' : 'text-success'}`}>
                      {formatCurrency(inv.remaining)}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-secondary">{t('customers.employee')}</span>
                    <span>{inv.employee}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default CustomersPage;
