import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FiPlus, FiEdit2, FiTrash2, FiPhone } from 'react-icons/fi';
import PageHeader from '../../../components/layout/PageHeader';
import Button from '../../../components/ui/Button';
import SearchInput from '../../../components/ui/SearchInput';
import Table from '../../../components/ui/Table';
import Pagination from '../../../components/ui/Pagination';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import ViewToggle from '../../../components/ui/ViewToggle';
import Avatar from '../../../components/ui/Avatar';
import { useData } from '../../../store/DataContext';
import { useNotification } from '../../../store/NotificationContext';
import '../styles/SuppliersPage.css';

const PAGE_SIZE = 10;
const STORAGE_KEY = 'viewMode:suppliers';

function SuppliersPage() {
  const { t, i18n } = useTranslation();
  const { suppliers, addSupplier, updateSupplier, deleteSupplier } = useData();
  const { success, error } = useNotification();

  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [formErrors, setFormErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [viewMode, setViewMode] = useState(() => localStorage.getItem(STORAGE_KEY) || 'table');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, viewMode);
  }, [viewMode]);

  const filteredSuppliers = useMemo(() => {
    if (!search) return suppliers;
    return suppliers.filter(
      (s) => s.name.includes(search) || s.phone.includes(search)
    );
  }, [suppliers, search]);

  const totalPages = Math.ceil(filteredSuppliers.length / PAGE_SIZE);
  const paginatedSuppliers = filteredSuppliers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const openAddModal = () => {
    setEditingSupplier(null);
    setFormData({ name: '', phone: '' });
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (supplier) => {
    setEditingSupplier(supplier);
    setFormData({ name: supplier.name, phone: supplier.phone || '' });
    setFormErrors({});
    setShowModal(true);
  };

  const handleSubmit = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = t('suppliers.errorNameRequired');
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const data = { name: formData.name.trim(), phone: formData.phone.trim() };

    if (editingSupplier) {
      updateSupplier(editingSupplier.id, data);
      success(t('suppliers.updated'));
    } else {
      addSupplier(data);
      success(t('suppliers.created'));
    }

    setShowModal(false);
  };

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteSupplier(deleteConfirm.id);
      success(t('suppliers.deleted'));
      setDeleteConfirm(null);
    }
  };

  const columns = [
    {
      accessor: 'name',
      header: t('suppliers.name'),
      sortable: true,
      render: (item) => (
        <div className="supplier-cell">
          <Avatar name={item.name} size="sm" />
          <span>{item.name}</span>
        </div>
      ),
    },
    { accessor: 'phone', header: t('suppliers.phone'), sortable: true },
    {
      accessor: 'actions',
      header: '',
      render: (item) => (
        <div className="cell-actions">
          <Button variant="ghost" size="sm" icon={<FiEdit2 />} onClick={() => openEditModal(item)} />
          <Button variant="ghost" size="sm" icon={<FiTrash2 />} onClick={() => setDeleteConfirm(item)} />
        </div>
      ),
    },
  ];

  return (
    <div className="page animate-fade-in" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <PageHeader
        title={t('suppliers.title')}
        subtitle={t('suppliers.titleCount', { count: suppliers.length })}
        actions={
          <Button variant="primary" icon={<FiPlus />} onClick={openAddModal}>
            {t('suppliers.add')}
          </Button>
        }
      />

      <div className="suppliers-toolbar">
        <SearchInput
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          onClear={() => { setSearch(''); setCurrentPage(1); }}
          placeholder={t('suppliers.searchPlaceholder')}
        />
        <ViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'table' ? (
        <Table
          columns={columns}
          data={paginatedSuppliers}
          emptyText={t('suppliers.empty')}
          keyExtractor={(item) => item.id}
        />
      ) : (
        <div className="suppliers-grid">
          {paginatedSuppliers.length === 0 ? (
            <div className="suppliers-empty">{suppliers.length === 0 ? t('suppliers.empty') : t('suppliers.noResults')}</div>
          ) : (
            paginatedSuppliers.map((supplier) => (
              <div key={supplier.id} className="supplier-card">
                <div className="supplier-card-top">
                  <div className="supplier-card-identity">
                    <Avatar name={supplier.name} size="lg" />
                    <div className="supplier-card-info">
                      <h3 className="supplier-card-name">{supplier.name}</h3>
                      {supplier.phone && (
                        <span className="supplier-card-phone">
                          <FiPhone size={12} />
                          {supplier.phone}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="supplier-card-actions">
                  <button className="supplier-card-action-btn edit" onClick={() => openEditModal(supplier)}>
                    <FiEdit2 size={14} />
                    {t('common.edit')}
                  </button>
                  <button className="supplier-card-action-btn delete" onClick={() => setDeleteConfirm(supplier)}>
                    <FiTrash2 size={14} />
                    {t('common.delete')}
                  </button>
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
        total={filteredSuppliers.length}
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingSupplier ? t('suppliers.edit') : t('suppliers.addNew')}
        size="sm"
      >
        <div className="supplier-form">
          <Input
            label={t('suppliers.name')}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            placeholder={t('suppliers.namePlaceholder')}
          />
          <Input
            label={t('suppliers.phone')}
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="05xxxxxxxx"
          />
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowModal(false)}>{t('common.cancel')}</Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editingSupplier ? t('common.update') : t('common.add')}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title={t('suppliers.deleteTitle')}
        message={t('suppliers.deleteConfirm', { name: deleteConfirm?.name })}
      />
    </div>
  );
}

export default SuppliersPage;
