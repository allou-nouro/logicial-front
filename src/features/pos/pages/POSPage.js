import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiSearch, FiTrash2, FiPlus, FiMinus, FiPrinter, FiDollarSign, FiX, FiUserPlus, FiShoppingCart, FiPlusCircle } from 'react-icons/fi';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import SearchInput from '../../../components/ui/SearchInput';
import { useData } from '../../../store/DataContext';
import { useAuth } from '../../../store/AuthContext';
import { useSettings } from '../../../store/SettingsContext';
import { useNotification } from '../../../store/NotificationContext';
import { api } from '../../../services/api';
import { printInvoice } from '../../../utils/printInvoice';
import '../styles/POSPage.css';

function POSPage() {
  const { products, setProducts, addInvoice, customers, addDebtInvoice } = useData();
  const { currentUser } = useAuth();
  const { settings, formatCurrency } = useSettings();
  const { success, error } = useNotification();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [notFoundBarcode, setNotFoundBarcode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [showDebtModal, setShowDebtModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);

  const barcodeRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    barcodeRef.current?.focus();
  }, []);

  const addToCart = useCallback(
    (product, quantity = 1) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { product, quantity, price: product.sellPrice }];
      });
      if (settings.enableBarcodeSound) {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = 1200;
          gain.gain.value = 0.3;
          osc.start();
          osc.stop(ctx.currentTime + 0.1);
        } catch (e) {}
      }
    },
    [settings.enableBarcodeSound]
  );

  const handleBarcode = useCallback(
    async (e) => {
      if (e.key === 'Enter') {
        const code = barcodeInput.trim();
        if (!code) return;

        const local = products.find((p) => p.barcode === code);
        if (local) {
          addToCart(local);
          setBarcodeInput('');
          success(t('pos.addedToCart', { name: local.name }));
          return;
        }

        try {
          const serverProduct = await api.products.findByBarcode(code);
          if (serverProduct) {
            setProducts((prev) => [...prev, serverProduct]);
            addToCart(serverProduct);
            setBarcodeInput('');
            success(t('pos.addedToCart', { name: serverProduct.name }));
            return;
          }
        } catch (err) {
          if (err.status !== 404) {
            console.error('findByBarcode error:', err);
          }
        }

        setNotFoundBarcode(code);
      }
    },
    [barcodeInput, products, addToCart, success, setProducts]
  );

  const handleSearchSelect = (product) => {
    addToCart(product);
    setShowSearch(false);
    setSearchQuery('');
    barcodeRef.current?.focus();
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.max(1, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount;
  const change = Math.max(0, parseFloat(paidAmount) - total);

  const filteredProducts = products.filter(
    (p) =>
      p.name.includes(searchQuery) ||
      p.barcode.includes(searchQuery)
  );

  useEffect(() => {
    if (showSearch && searchQuery.trim()) {
      const exact = products.find((p) => p.barcode === searchQuery.trim());
      if (exact) {
        addToCart(exact);
        setShowSearch(false);
        setSearchQuery('');
        success(t('pos.addedToCart', { name: exact.name }));
      }
    }
  }, [searchQuery, showSearch, products, addToCart, success, t, setShowSearch, setSearchQuery]);

  useEffect(() => {
    const code = barcodeInput.trim();
    if (!code) return;
    const local = products.find((p) => p.barcode === code);
    if (local) {
      addToCart(local);
      setBarcodeInput('');
      success(t('pos.addedToCart', { name: local.name }));
      return;
    }
    (async () => {
      try {
        const serverProduct = await api.products.findByBarcode(code);
        if (serverProduct) {
          setProducts((prev) => [...prev, serverProduct]);
          addToCart(serverProduct);
          setBarcodeInput('');
          success(t('pos.addedToCart', { name: serverProduct.name }));
        }
      } catch (err) {
        if (err.status !== 404) {
          console.error('findByBarcode error:', err);
        }
      }
    })();
  }, [barcodeInput, products, addToCart, success, t, setBarcodeInput, setProducts]);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.includes(customerSearch) ||
      c.phone.includes(customerSearch)
  );

  const handlePayment = () => {
    if (cart.length === 0) {
      error(t('pos.errorCartEmpty'));
      return;
    }
    const invoiceItems = cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      quantity: item.quantity,
      price: item.price,
    }));
    const invoice = {
      invoiceNumber: `INV-${String(Date.now()).slice(-6)}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString(i18n.language === 'fr' ? 'fr-FR' : 'ar-DZ', { hour: '2-digit', minute: '2-digit' }),
      employee: currentUser?.name,
      items: invoiceItems,
      total: total,
      discount: discountAmount,
      tax: 0,
      paymentType: 'cash',
    };
    addInvoice(invoice);
    success(t('pos.successPayment'));
    if (settings.autoPrint) {
      printInvoice({ ...invoice, paid: paidAmount }, settings, formatCurrency, t);
    }
    resetCart();
    barcodeRef.current?.focus();
  };

  const handleDebt = () => {
    if (cart.length === 0) {
      error(t('pos.errorCartEmpty'));
      return;
    }
    setShowDebtModal(true);
  };

  const confirmDebt = () => {
    if (!selectedCustomer) {
      error(t('pos.errorNoCustomer'));
      return;
    }

    const debtInv = {
      invoiceNumber: `INV-${String(Date.now()).slice(-6)}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString(i18n.language === 'fr' ? 'fr-FR' : 'ar-DZ', { hour: '2-digit', minute: '2-digit' }),
      employee: currentUser?.name,
      customer: selectedCustomer.name,
      customerId: selectedCustomer.id,
      total: total,
      paid: 0,
      remaining: total,
      status: 'unpaid',
    };
    addDebtInvoice(debtInv);
    success(t('pos.successDebt'));
    resetCart();
    setShowDebtModal(false);
    setSelectedCustomer(null);
    barcodeRef.current?.focus();
  };

  const resetCart = () => {
    setCart([]);
    setDiscount(0);
    setPaidAmount(0);
  };

  const confirmCancel = () => {
    resetCart();
    setShowConfirmCancel(false);
    barcodeRef.current?.focus();
  };

  return (
    <div className="pos-page" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="pos-layout">
        <div className="pos-cart-panel">
          <div className="pos-header">
            <div className="pos-barcode-wrapper">
              <input
                ref={barcodeRef}
                type="text"
                className="pos-barcode-input"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyDown={handleBarcode}
                placeholder={t('pos.barcodePlaceholder')}
                autoFocus
              />
              <button
                className="pos-barcode-search-btn"
                onClick={() => {
                  setShowSearch(true);
                  setSearchQuery(barcodeInput);
                  setTimeout(() => searchRef.current?.focus(), 100);
                }}
              >
                <FiSearch />
              </button>
            </div>
          </div>

          <div className="pos-cart">
            {cart.length === 0 ? (
              <div className="pos-cart-empty">
                <FiShoppingCart className="pos-cart-empty-icon" />
                <p>{t('pos.cartEmpty')}</p>
                <span>{t('pos.cartEmptyHint')}</span>
              </div>
            ) : (
              <div className="pos-cart-items">
                {cart.map((item) => (
                  <div key={item.product.id} className="pos-cart-item">
                    <div className="pos-cart-item-top">
                      <span className="pos-cart-item-name">{item.product.name}</span>
                      <span className="pos-cart-item-total">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                    <div className="pos-cart-item-bottom">
                      <span className="pos-cart-item-price">{t('pos.unitPrice')}: {formatCurrency(item.price)}</span>
                      <div className="pos-cart-item-controls">
                        <button
                          className="pos-qty-btn"
                          onClick={() => updateQuantity(item.product.id, -1)}
                        >
                          <FiMinus />
                        </button>
                        <span className="pos-qty-value">{item.quantity}</span>
                        <button
                          className="pos-qty-btn"
                          onClick={() => updateQuantity(item.product.id, 1)}
                        >
                          <FiPlus />
                        </button>
                        <button
                          className="pos-remove-btn"
                          onClick={() => removeFromCart(item.product.id)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pos-side-panel">
          <div className="pos-summary">
            <div className="pos-summary-title">{t('pos.invoiceSummary')}</div>
            <div className="pos-summary-row">
              <span>{t('pos.subtotal')}</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="pos-summary-row">
              <span>{t('pos.discount')}</span>
              <div className="pos-summary-input">
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Math.min(100, Number(e.target.value))))}
                  className="pos-summary-field"
                  min="0"
                  max="100"
                />
                <span>%</span>
              </div>
            </div>
            <div className="pos-summary-divider" />
            <div className="pos-summary-row pos-summary-total">
              <span>{t('pos.total')}</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <div className="pos-summary-row">
              <span>{t('pos.paid')}</span>
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
                className="pos-summary-field pos-summary-paid"
                placeholder="0.00"
                min="0"
              />
            </div>
            <div className="pos-summary-row pos-summary-change">
              <span>{t('pos.change')}</span>
              <span className={change > 0 ? 'text-success' : ''}>
                {formatCurrency(change)}
              </span>
            </div>
          </div>

          <div className="pos-actions">
            <Button
              variant="success"
              size="lg"
              fullWidth
              icon={<FiDollarSign />}
              onClick={handlePayment}
              disabled={cart.length === 0}
            >
              {t('pos.pay')}
            </Button>
            <div className="pos-actions-row">
              <Button
                variant="outline"
                icon={<FiUserPlus />}
                onClick={handleDebt}
                disabled={cart.length === 0}
              >
                {t('pos.debt')}
              </Button>
              <Button
                variant="secondary"
                icon={<FiPrinter />}
                disabled={cart.length === 0}
                onClick={() => {
                  if (cart.length === 0) return;
                  const invoiceItems = cart.map((item) => ({
                    productId: item.product.id,
                    productName: item.product.name,
                    quantity: item.quantity,
                    price: item.price,
                  }));
                  const invoice = {
                    invoiceNumber: `INV-${String(Date.now()).slice(-6)}`,
                    date: new Date().toISOString().split('T')[0],
                    time: new Date().toLocaleTimeString(i18n.language === 'fr' ? 'fr-FR' : 'ar-DZ', { hour: '2-digit', minute: '2-digit' }),
                    employee: currentUser?.name,
                    items: invoiceItems,
                    total: total,
                    discount: discountAmount,
                    tax: 0,
                    paymentType: 'cash',
                  };
                  printInvoice({ ...invoice, paid: paidAmount }, settings, formatCurrency, t);
                }}
              >
                {t('pos.print')}
              </Button>
              <Button
                variant="ghost"
                icon={<FiX />}
                onClick={() => setShowConfirmCancel(true)}
                disabled={cart.length === 0}
              >
                {t('pos.cancel')}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showSearch}
        onClose={() => { setShowSearch(false); barcodeRef.current?.focus(); }}
        title={t('pos.searchTitle')}
        size="md"
      >
        <SearchInput
          ref={searchRef}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('pos.searchPlaceholder')}
          onClear={() => setSearchQuery('')}
        />
        <div className="pos-search-results">
          {filteredProducts.length === 0 ? (
            <div className="pos-search-empty">
              <p>{t('pos.noResults')}</p>
            </div>
          ) : (
            filteredProducts.map((product) => (
              <button
                key={product.id}
                className="pos-search-item"
                onClick={() => handleSearchSelect(product)}
              >
                <div className="pos-search-item-info">
                  <span className="pos-search-item-name">{product.name}</span>
                  <span className="pos-search-item-barcode">{product.barcode}</span>
                </div>
                <span className="pos-search-item-price">{formatCurrency(product.sellPrice)}</span>
              </button>
            ))
          )}
        </div>
      </Modal>

      <Modal
        isOpen={showDebtModal}
        onClose={() => { setShowDebtModal(false); setSelectedCustomer(null); }}
        title={t('pos.debtTitle')}
        size="md"
      >
        <SearchInput
          value={customerSearch}
          onChange={(e) => setCustomerSearch(e.target.value)}
          placeholder={t('pos.customerSearch')}
          onClear={() => setCustomerSearch('')}
        />
        <div className="pos-customer-list">
          {filteredCustomers.length === 0 ? (
            <div className="pos-search-empty">
              <p>{t('pos.noCustomers')}</p>
            </div>
          ) : (
            filteredCustomers.map((customer) => (
              <button
                key={customer.id}
                className={`pos-customer-item ${selectedCustomer?.id === customer.id ? 'pos-customer-selected' : ''}`}
                onClick={() => setSelectedCustomer(customer)}
              >
                <div className="pos-customer-info">
                  <span className="pos-customer-name">{customer.name}</span>
                  <span className="pos-customer-phone">{customer.phone}</span>
                </div>
                <span className="pos-customer-debt">{formatCurrency(customer.totalDebt)}</span>
              </button>
            ))
          )}
        </div>
        <div className="pos-debt-summary" style={{ marginTop: '16px' }}>
          <div className="pos-payment-row">
            <span>{t('pos.invoiceTotal')}</span>
            <span>{formatCurrency(total)}</span>
          </div>
          {selectedCustomer && (
            <div className="pos-debt-customer-info">
              <span>{t('pos.customerLabel', { name: selectedCustomer.name })}</span>
              <span>{t('pos.currentDebt', { amount: formatCurrency(selectedCustomer.totalDebt) })}</span>
            </div>
          )}
        </div>
        <div className="form-actions" style={{ borderTop: 'none' }}>
          <Button variant="ghost" onClick={() => { setShowDebtModal(false); setSelectedCustomer(null); }}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="primary"
            onClick={confirmDebt}
            disabled={!selectedCustomer}
          >
            {t('pos.confirmDebt')}
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={!!notFoundBarcode}
        onClose={() => setNotFoundBarcode('')}
        title={t('pos.barcodeNotFound')}
        size="sm"
      >
        <p className="text-sm text-secondary" dangerouslySetInnerHTML={{ __html: t('pos.barcodeNotFoundMsg', { barcode: notFoundBarcode }) }} />
        <div className="form-actions" style={{ borderTop: 'none' }}>
          <Button variant="ghost" onClick={() => setNotFoundBarcode('')}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              const code = notFoundBarcode;
              setNotFoundBarcode('');
              navigate('/products', { state: { newBarcode: code } });
            }}
          >
            <FiPlusCircle /> {t('pos.addNewProduct')}
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={showConfirmCancel}
        onClose={() => setShowConfirmCancel(false)}
        title={t('pos.cancelConfirmTitle')}
        size="sm"
      >
        <p className="text-sm text-secondary">{t('pos.cancelConfirmMsg')}</p>
        <div className="form-actions" style={{ borderTop: 'none' }}>
          <Button variant="ghost" onClick={() => setShowConfirmCancel(false)}>
            {t('common.cancel')}
          </Button>
          <Button variant="danger" onClick={confirmCancel}>
            {t('pos.confirmCancel')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default POSPage;
