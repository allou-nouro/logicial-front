import React, { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiPackage, FiPlus, FiEdit2, FiTrash2, FiDollarSign, FiShoppingCart, FiBox, FiTruck } from 'react-icons/fi';
import PageHeader from '../../../components/layout/PageHeader';
import Button from '../../../components/ui/Button';
import SearchInput from '../../../components/ui/SearchInput';
import Table from '../../../components/ui/Table';
import Pagination from '../../../components/ui/Pagination';
import Badge from '../../../components/ui/Badge';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import ViewToggle from '../../../components/ui/ViewToggle';
import { useData } from '../../../store/DataContext';
import { useNotification } from '../../../store/NotificationContext';
import { useSettings } from '../../../store/SettingsContext';
import { isValidBarcode, isDuplicateBarcode } from '../../../utils/barcode';
import '../styles/ProductsPage.css';

const PAGE_SIZE = 10;
const STORAGE_KEY = 'viewMode:products';

function ProductsPage() {
  const { t, i18n } = useTranslation();
  const { products, categories, suppliers, addProduct, updateProduct, deleteProduct } = useData();
  const { success, error } = useNotification();
  const { formatCurrency } = useSettings();
  const location = useLocation();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState(() => localStorage.getItem(STORAGE_KEY) || 'table');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, viewMode);
  }, [viewMode]);

  useEffect(() => {
    if (location.state?.newBarcode) {
      setFormData((prev) => ({ ...prev, barcode: location.state.newBarcode }));
      setShowModal(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '', barcode: '', category: '', sellPrice: '', buyPrice: '', stock: '', status: 'active',
  });
  const [formErrors, setFormErrors] = useState({});

  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search) {
      result = result.filter(
        (p) =>
          p.name.includes(search) || p.barcode.includes(search)
      );
    }

    if (categoryFilter) {
      result = result.filter((p) => p.category === categoryFilter);
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortBy === 'sellPrice') cmp = a.sellPrice - b.sellPrice;
      else if (sortBy === 'buyPrice') cmp = a.buyPrice - b.buyPrice;
      else if (sortBy === 'stock') cmp = a.stock - b.stock;
      else if (sortBy === 'barcode') cmp = a.barcode.localeCompare(b.barcode);
      return sortOrder === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [products, search, categoryFilter, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleSort = (accessor) => {
    if (sortBy === accessor) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(accessor);
      setSortOrder('asc');
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', barcode: '', category: '', supplier: '', sellPrice: '', buyPrice: '', stock: '', status: 'active' });
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      barcode: product.barcode,
      category: product.category,
      supplier: product.supplier || '',
      sellPrice: String(product.sellPrice),
      buyPrice: String(product.buyPrice),
      stock: String(product.stock),
      status: product.status,
    });
    setFormErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = t('products.errorNameRequired');
    if (!formData.barcode.trim()) {
      errors.barcode = t('products.errorBarcodeRequired');
    } else if (!isValidBarcode(formData.barcode)) {
      errors.barcode = t('products.errorBarcodeInvalid');
    } else {
      const dup = isDuplicateBarcode(formData.barcode, products, editingProduct?.id);
      if (dup) errors.barcode = t('products.errorBarcodeDuplicate', { name: dup.name });
    }
    if (!formData.category) errors.category = t('products.errorCategoryRequired');
    if (!formData.sellPrice || Number(formData.sellPrice) <= 0) errors.sellPrice = t('products.errorSellPriceRequired');
    if (!formData.buyPrice || Number(formData.buyPrice) <= 0) errors.buyPrice = t('products.errorBuyPriceRequired');
    if (formData.stock === '' || Number(formData.stock) < 0) errors.stock = t('products.errorStockRequired');
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const data = {
      name: formData.name.trim(),
      barcode: formData.barcode.trim(),
      category: formData.category,
      supplier: formData.supplier,
      sellPrice: Number(formData.sellPrice),
      buyPrice: Number(formData.buyPrice),
      stock: Number(formData.stock),
      status: formData.status,
    };

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
        success(t('products.updated'));
      } else {
        await addProduct(data);
        success(t('products.created'));
      }
      setShowModal(false);
    } catch (err) {
      if (err.message?.includes('موجود مسبقاً')) {
        setFormErrors((prev) => ({ ...prev, barcode: t('products.errorBarcodeExists') }));
      } else {
        error(err.message || t('products.saveFailed'));
      }
    }
  };

  const handleDelete = () => {
    if (deleteConfirm) {
      deleteProduct(deleteConfirm.id);
      success(t('products.deleted'));
      setDeleteConfirm(null);
    }
  };

  const categoryOptions = categories.map((c) => ({ value: c.name, label: c.name }));

  const columns = [
    {
      accessor: 'name',
      header: t('products.productName'),
      sortable: true,
      render: (item) => (
        <div className="product-cell">
          <div className="product-image-placeholder">
            <FiPackage />
          </div>
          <div>
            <div className="font-medium">{item.name}</div>
            <div className="text-xs text-tertiary">{item.barcode}</div>
          </div>
        </div>
      ),
    },
    { accessor: 'category', header: t('products.category'), sortable: true },
    { accessor: 'supplier', header: t('products.supplier'), sortable: true,
      render: (item) => item.supplier || <span className="text-tertiary">—</span>,
    },
    {
      accessor: 'sellPrice',
      header: t('products.sellPrice'),
      sortable: true,
      render: (item) => formatCurrency(item.sellPrice),
    },
    {
      accessor: 'buyPrice',
      header: t('products.buyPrice'),
      sortable: true,
      render: (item) => formatCurrency(item.buyPrice),
    },
    {
      accessor: 'stock',
      header: t('products.stock'),
      sortable: true,
      render: (item) => (
        <span className={item.stock < 10 ? 'text-error font-semibold' : ''}>
          {item.stock}
        </span>
      ),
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
          <Button
            variant="ghost"
            size="sm"
            icon={<FiEdit2 />}
            onClick={() => openEditModal(item)}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<FiTrash2 />}
            onClick={() => setDeleteConfirm(item)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="page animate-fade-in" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <PageHeader
        title={t('products.title')}
        subtitle={t('products.titleCount', { count: products.length })}
        actions={
          <Button variant="primary" icon={<FiPlus />} onClick={openAddModal}>
            {t('products.add')}
          </Button>
        }
      />

      <div className="products-toolbar">
        <SearchInput
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          onClear={() => { setSearch(''); setCurrentPage(1); }}
          placeholder={t('products.searchPlaceholder')}
        />
        <Select
          options={[{ value: '', label: t('products.allCategories') }, ...categoryOptions]}
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
          className="products-filter"
        />
        <ViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === 'table' ? (
        <Table
          columns={columns}
          data={paginatedProducts}
          onSort={handleSort}
          sortBy={sortBy}
          sortOrder={sortOrder}
          emptyText={t('products.empty')}
          keyExtractor={(item) => item.id}
        />
      ) : (
        <div className="products-grid">
          {paginatedProducts.length === 0 ? (
            <div className="products-empty">{products.length === 0 ? t('products.empty') : t('products.noResults')}</div>
          ) : (
            paginatedProducts.map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-card-top">
                  <div className="product-card-identity">
                    <div className="product-card-icon">
                      <FiPackage size={22} />
                    </div>
                    <div className="product-card-info">
                      <h3 className="product-card-name">{product.name}</h3>
                      <span className="product-card-barcode">{product.barcode}</span>
                    </div>
                  </div>
                  <Badge variant={product.status === 'active' ? 'success' : 'danger'}>
                    {product.status === 'active' ? t('common.active') : t('common.inactive')}
                  </Badge>
                </div>

                <div className="product-card-category">
                  <span>{product.category}</span>
                  {product.supplier && (
                    <span className="product-card-supplier">
                      <FiTruck size={12} />
                      {product.supplier}
                    </span>
                  )}
                </div>

                <div className="product-card-stats">
                  <div className="product-card-stat">
                    <div className="product-card-stat-icon">
                      <FiDollarSign size={16} />
                    </div>
                    <div className="product-card-stat-body">
                      <span className="product-card-stat-label">{t('products.sellPrice')}</span>
                      <span className="product-card-stat-value">{formatCurrency(product.sellPrice)}</span>
                    </div>
                  </div>
                  <div className="product-card-stat">
                    <div className="product-card-stat-icon">
                      <FiShoppingCart size={16} />
                    </div>
                    <div className="product-card-stat-body">
                      <span className="product-card-stat-label">{t('products.buyPrice')}</span>
                      <span className="product-card-stat-value">{formatCurrency(product.buyPrice)}</span>
                    </div>
                  </div>
                  <div className="product-card-stat">
                    <div className="product-card-stat-icon">
                      <FiBox size={16} />
                    </div>
                    <div className="product-card-stat-body">
                      <span className="product-card-stat-label">{t('products.stock')}</span>
                      <span className={`product-card-stat-value ${product.stock < 10 ? 'text-error' : ''}`}>
                        {product.stock}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="product-card-actions">
                  <button
                    className="product-card-action-btn edit"
                    onClick={() => openEditModal(product)}
                  >
                    <FiEdit2 size={14} />
                    {t('common.edit')}
                  </button>
                  <button
                    className="product-card-action-btn delete"
                    onClick={() => setDeleteConfirm(product)}
                  >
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
        total={filteredProducts.length}
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingProduct ? t('products.edit') : t('products.addNew')}
        size="md"
      >
        <div className="product-form">
          <div className="form-row">
            <Input
              label={t('products.name')}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              error={formErrors.name}
              placeholder={t('products.namePlaceholder')}
            />
            <Input
              label={t('products.barcode')}
              value={formData.barcode}
              onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
              error={formErrors.barcode}
              placeholder={t('products.barcodePlaceholder')}
            />
          </div>
          <div className="form-row">
            <Select
              label={t('products.category')}
              options={categoryOptions}
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              error={formErrors.category}
              placeholder={t('products.categoryPlaceholder')}
            />
            <Select
              label={t('products.supplier')}
              options={[{ value: '', label: t('products.noSupplier') }, ...suppliers.map((s) => ({ value: s.name, label: s.name }))]}
              value={formData.supplier}
              onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
              placeholder={t('products.supplierPlaceholder')}
            />
          </div>
          <div className="form-row">
            <Input
              label={t('products.sellPrice')}
              type="number"
              value={formData.sellPrice}
              onChange={(e) => setFormData({ ...formData, sellPrice: e.target.value })}
              error={formErrors.sellPrice}
              placeholder="0.00"
            />
            <Input
              label={t('products.buyPrice')}
              type="number"
              value={formData.buyPrice}
              onChange={(e) => setFormData({ ...formData, buyPrice: e.target.value })}
              error={formErrors.buyPrice}
              placeholder="0.00"
            />
            <Input
              label={t('products.stock')}
              type="number"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              error={formErrors.stock}
              placeholder="0"
            />
          </div>
          <Select
            label={t('common.status')}
            options={[
              { value: 'active', label: t('common.active') },
              { value: 'inactive', label: t('common.inactive') },
            ]}
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          />
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setShowModal(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editingProduct ? t('common.update') : t('common.add')}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title={t('products.deleteTitle')}
        message={t('products.deleteConfirm', { name: deleteConfirm?.name })}
      />
    </div>
  );
}

export default ProductsPage;
