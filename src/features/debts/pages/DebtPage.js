import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FiDollarSign, FiCheck, FiFileText, FiClock, FiUser, FiHash } from 'react-icons/fi';
import PageHeader from '../../../components/layout/PageHeader';
import Table from '../../../components/ui/Table';
import Pagination from '../../../components/ui/Pagination';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import SearchInput from '../../../components/ui/SearchInput';
import ViewToggle from '../../../components/ui/ViewToggle';
import { useData } from '../../../store/DataContext';
import { useSettings } from '../../../store/SettingsContext';
import { useNotification } from '../../../store/NotificationContext';
import '../styles/DebtPage.css';

const PAGE_SIZE = 10;
const STORAGE_KEY = 'viewMode:debts';

function DebtPage() {
  const { t, i18n } = useTranslation();
  const { debtInvoices, payDebt } = useData();
  const { formatCurrency } = useSettings();
  const { success, error } = useNotification();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [payTarget, setPayTarget] = useState(null);
  const [payAmount, setPayAmount] = useState(0);
  const [viewMode, setViewMode] = useState(() => localStorage.getItem(STORAGE_KEY) || 'table');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, viewMode);
  }, [viewMode]);

  const filtered = useMemo(() => {
    if (!search) return debtInvoices;
    return debtInvoices.filter(
      (inv) =>
        inv.invoiceNumber.includes(search) ||
        inv.customer?.includes(search) ||
        inv.employee?.includes(search)
    );
  }, [debtInvoices, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const totalDebt = filtered.reduce((sum, inv) => sum + inv.remaining, 0);

  const statusMap = {
    unpaid: { label: t('debts.unpaidStatus'), variant: 'danger' },
    partial: { label: t('debts.partiallyPaid'), variant: 'warning' },
    paid: { label: t('debts.paid'), variant: 'success' },
  };

  const columns = [
    { accessor: 'invoiceNumber', header: t('debts.invoiceNumber'), sortable: true },
    { accessor: 'date', header: t('debts.date'), sortable: true },
    { accessor: 'employee', header: t('debts.employee'), sortable: true },
    { accessor: 'customer', header: t('debts.customer'), sortable: true },
    {
      accessor: 'total',
      header: t('debts.total'),
      sortable: true,
      render: (item) => formatCurrency(item.total),
    },
    {
      accessor: 'remaining',
      header: t('debts.remaining'),
      sortable: true,
      render: (item) => (
        <span className="text-warning font-semibold">{formatCurrency(item.remaining)}</span>
      ),
    },
    {
      accessor: 'status',
      header: t('common.status'),
      render: (item) => {
        const s = statusMap[item.status] || { label: item.status, variant: 'default' };
        return <Badge variant={s.variant}>{s.label}</Badge>;
      },
    },
    {
      accessor: 'actions',
      header: t('common.actions'),
      render: (item) =>
        item.status !== 'paid' ? (
          <button
            className="debt-pay-btn"
            onClick={() => { setPayTarget(item); setPayAmount(item.remaining); }}
          >
            <FiCheck size={14} /> {t('debts.pay')}
          </button>
        ) : (
          <span className="text-success text-sm">{t('debts.completed')}</span>
        ),
    },
  ];

  return (
    <div className="page animate-fade-in" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <PageHeader
        title={t('debts.title')}
        subtitle={t('debts.titleTotal', { amount: formatCurrency(totalDebt) })}
      />

      <div className="debts-summary-cards">
        <div className="debt-summary-card">
          <span className="debt-summary-label">{t('debts.totalInvoices')}</span>
          <span className="debt-summary-value">{debtInvoices.length}</span>
        </div>
        <div className="debt-summary-card">
          <span className="debt-summary-label">{t('debts.totalDebt')}</span>
          <span className="debt-summary-value warning">
            {formatCurrency(debtInvoices.reduce((s, i) => s + i.remaining, 0))}
          </span>
        </div>
        <div className="debt-summary-card">
          <span className="debt-summary-label">{t('debts.unpaid')}</span>
          <span className="debt-summary-value danger">
            {debtInvoices.filter((i) => i.status === 'unpaid').length}
          </span>
        </div>
      </div>

      <div className="debts-toolbar">
        <SearchInput
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          onClear={() => { setSearch(''); setCurrentPage(1); }}
          placeholder={t('debts.searchPlaceholder')}
        />
        <ViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'table' ? (
        <Table
          columns={columns}
          data={paginated}
          emptyText={t('debts.empty')}
          keyExtractor={(item) => item.id}
        />
      ) : (
        <div className="debts-grid">
          {paginated.length === 0 ? (
            <div className="debts-empty">{debtInvoices.length === 0 ? t('debts.empty') : t('debts.noResults')}</div>
          ) : (
            paginated.map((inv) => {
              const s = statusMap[inv.status] || { label: inv.status, variant: 'default' };
              return (
                <div key={inv.id} className="debt-card">
                  <div className="debt-card-top">
                    <div className="debt-card-identity">
                      <div className="debt-card-avatar">
                        <FiFileText size={20} />
                      </div>
                      <div className="debt-card-info">
                        <h3 className="debt-card-number">{inv.invoiceNumber}</h3>
                        <span className="debt-card-date">{inv.date}</span>
                      </div>
                    </div>
                    <Badge variant={s.variant}>{s.label}</Badge>
                  </div>
                  <div className="debt-card-meta">
                    <div className="debt-card-meta-item">
                      <FiUser size={12} />
                      <span>{inv.customer}</span>
                    </div>
                    <div className="debt-card-meta-item">
                      <FiHash size={12} />
                      <span>{inv.employee}</span>
                    </div>
                  </div>
                  <div className="debt-card-stats">
                    <div className="debt-card-stat">
                      <div className="debt-card-stat-icon">
                        <FiDollarSign size={16} />
                      </div>
                      <div className="debt-card-stat-body">
                        <span className="debt-card-stat-label">{t('debts.total')}</span>
                        <span className="debt-card-stat-value">{formatCurrency(inv.total)}</span>
                      </div>
                    </div>
                    <div className="debt-card-stat">
                      <div className="debt-card-stat-icon">
                        <FiClock size={16} />
                      </div>
                      <div className="debt-card-stat-body">
                        <span className="debt-card-stat-label">{t('debts.remaining')}</span>
                        <span className="debt-card-stat-value text-warning">{formatCurrency(inv.remaining)}</span>
                      </div>
                    </div>
                  </div>
                  {inv.status !== 'paid' && (
                    <button
                      className="debt-card-pay-btn"
                      onClick={() => { setPayTarget(inv); setPayAmount(inv.remaining); }}
                    >
                      <FiCheck size={16} />
                      {t('debts.pay')}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        total={filtered.length}
      />

      <Modal
        isOpen={!!payTarget}
        onClose={() => setPayTarget(null)}
        title={t('debts.payTitle')}
        size="sm"
      >
        {payTarget && (
          <div className="debt-pay-modal">
            <div className="debt-pay-info">
              <div className="debt-pay-info-row">
                <span>{t('debts.customer')}</span>
                <span className="fw-semibold">{payTarget.customer}</span>
              </div>
              <div className="debt-pay-info-row">
                <span>{t('debts.invoiceNumber')}</span>
                <span className="fw-semibold">{payTarget.invoiceNumber}</span>
              </div>
              <div className="debt-pay-info-row">
                <span>{t('debts.remaining')}</span>
                <span className="fw-semibold text-warning">{formatCurrency(payTarget.remaining)}</span>
              </div>
            </div>
            <div className="debt-pay-field">
              <label>{t('debts.payAmount')}</label>
              <input
                type="number"
                className="debt-pay-input"
                value={payAmount}
                onChange={(e) => setPayAmount(Math.min(Number(e.target.value), payTarget.remaining))}
                min="0"
                max={payTarget.remaining}
                autoFocus
              />
            </div>
            <div className="debt-pay-actions">
              <Button variant="ghost" onClick={() => setPayTarget(null)}>{t('common.cancel')}</Button>
              <Button
                variant="success"
                onClick={() => {
                  if (payAmount <= 0) { error(t('debts.payError')); return; }
                  payDebt(payTarget.id, Number(payAmount));
                  success(t('debts.paySuccess', { amount: formatCurrency(payAmount) }));
                  setPayTarget(null);
                  setPayAmount(0);
                }}
                disabled={payAmount <= 0}
              >
                {t('debts.payConfirm')}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default DebtPage;
