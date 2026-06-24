import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FiUserPlus, FiPlus, FiEdit2, FiTrash2, FiShield } from 'react-icons/fi';
import PageHeader from '../../../components/layout/PageHeader';
import Button from '../../../components/ui/Button';
import Table from '../../../components/ui/Table';
import Pagination from '../../../components/ui/Pagination';
import Badge from '../../../components/ui/Badge';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { useData } from '../../../store/DataContext';
import { useNotification } from '../../../store/NotificationContext';
import '../styles/EmployeesPage.css';

const PAGE_SIZE = 10;

function EmployeesPage() {
  const { t, i18n } = useTranslation();
  const { employees, setEmployees } = useData();
  const { success } = useNotification();

  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);
  const [formData, setFormData] = useState({
    name: '', username: '', phone: '', password: '', role: 'employee', status: 'active',
  });

  const filtered = employees;
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const openAdd = () => {
    setEditingEmp(null);
    setFormData({ name: '', username: '', phone: '', password: '', role: 'employee', status: 'active' });
    setShowModal(true);
  };

  const openEdit = (emp) => {
    setEditingEmp(emp);
    setFormData({
      name: emp.name,
      username: emp.username,
      phone: emp.phone || '',
      password: '',
      role: emp.role,
      status: emp.status,
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (editingEmp) {
      setEmployees((prev) =>
        prev.map((e) =>
          e.id === editingEmp.id
            ? { ...e, ...formData, password: formData.password || e.password }
            : e
        )
      );
      success(t('employees.updated'));
    } else {
      const newEmp = {
        ...formData,
        id: Date.now(),
        salesCount: 0,
      };
      setEmployees((prev) => [...prev, newEmp]);
      success(t('employees.created'));
    }
    setShowModal(false);
  };

  const handleDelete = (emp) => {
    setEmployees((prev) => prev.filter((e) => e.id !== emp.id));
    success(t('employees.deleted'));
  };

  const columns = [
    { accessor: 'name', header: t('employees.name'), sortable: true },
    { accessor: 'username', header: t('employees.username'), sortable: true },
    { accessor: 'phone', header: t('employees.phone'), sortable: true },
    {
      accessor: 'role',
      header: t('employees.role'),
      render: (item) => (
        <Badge variant={item.role === 'manager' ? 'info' : 'default'}>
          {item.role === 'manager' ? t('employees.manager') : t('employees.employee')}
        </Badge>
      ),
    },
    {
      accessor: 'salesCount',
      header: t('employees.sales'),
      sortable: true,
    },
    {
      accessor: 'status',
      header: t('common.status'),
      render: (item) => (
        <Badge variant={item.status === 'active' ? 'success' : 'danger'}>
          {item.status === 'active' ? t('common.active') : t('common.inactive')}
        </Badge>
      ),
    },
    {
      accessor: 'actions',
      header: '',
      render: (item) => (
        <div className="cell-actions">
          <Button variant="ghost" size="sm" icon={<FiEdit2 />} onClick={() => openEdit(item)} />
          <Button variant="ghost" size="sm" icon={<FiTrash2 />} onClick={() => handleDelete(item)} />
        </div>
      ),
    },
  ];

  return (
    <div className="page animate-fade-in" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <PageHeader
        title={t('employees.title')}
        subtitle={t('employees.titleCount', { count: employees.length })}
        actions={
          <Button variant="primary" icon={<FiPlus />} onClick={openAdd}>
            {t('employees.add')}
          </Button>
        }
      />

      <Table
        columns={columns}
        data={paginated}
        emptyText={t('employees.empty')}
        keyExtractor={(item) => item.id}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        total={filtered.length}
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingEmp ? t('employees.edit') : t('employees.addNew')}
        size="md"
      >
        <div className="employee-form">
          <div className="form-row">
            <Input
              label={t('employees.name')}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={t('employees.namePlaceholder')}
            />
            <Input
              label={t('employees.username')}
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder={t('employees.usernamePlaceholder')}
            />
          </div>
          <div className="form-row">
            <Input
              label={t('employees.phone')}
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="05xxxxxxxx"
            />
            <Input
              label={t('employees.password')}
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder={editingEmp ? t('employees.passwordLeaveEmpty') : t('employees.passwordPlaceholder')}
            />
          </div>
          <div className="form-row">
            <Select
              label={t('employees.role')}
              options={[
                { value: 'employee', label: t('employees.employee') },
              ]}
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            />
            <Select
              label={t('common.status')}
              options={[
                { value: 'active', label: t('common.active') },
                { value: 'inactive', label: t('common.inactive') },
              ]}
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            />
          </div>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowModal(false)}>{t('common.cancel')}</Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editingEmp ? t('common.update') : t('common.add')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default EmployeesPage;
