import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { api } from '../services/api';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [debtInvoices, setDebtInvoices] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [employees, setEmployeesState] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const employeesRef = useRef(employees);
  employeesRef.current = employees;

  useEffect(() => {
    Promise.all([
      api.products.getAll().catch(() => []),
      api.categories.getAll().catch(() => []),
      api.customers.getAll().catch(() => []),
      api.debts.getAll().catch(() => []),
      api.invoices.getAll().catch(() => []),
      api.users.getAll().catch(() => {
        const stored = localStorage.getItem('pos_cached_users');
        return stored ? JSON.parse(stored) : [];
      }),
      api.suppliers.getAll().catch(() => []),
    ]).then(([prods, cats, custs, debts, invs, users, supps]) => {
      setProducts(prods);
      setCategories(cats);
      setCustomers(custs);
      setDebtInvoices(debts);
      setInvoices(invs);
      setEmployeesState(users);
      setSuppliers(supps);
      localStorage.setItem('pos_cached_users', JSON.stringify(users));
    });
  }, []);

  const setEmployees = useCallback((updater) => {
    if (typeof updater === 'function') {
      setEmployeesState((prev) => {
        const next = updater(prev);
        if (next.length > prev.length) {
          const added = next.find(n => n.id && !prev.some(p => p.id === n.id));
          if (added) {
            const { id, salesCount, ...rest } = added;
            api.users.create(rest).then((created) => {
              setEmployeesState((p) => p.map((e) => (e.id === added.id ? created : e)));
            }).catch(() => {});
          }
        } else if (next.length < prev.length) {
          const removed = prev.find(p => !next.some(n => n.id === p.id));
          if (removed) api.users.delete(removed.id).catch(() => {});
        } else {
          const changed = next.find((n) => {
            const old = prev.find((p) => p.id === n.id);
            return old && (JSON.stringify(old) !== JSON.stringify(n));
          });
          if (changed) api.users.update(changed.id, changed).catch(() => {});
        }
        return next;
      });
    } else {
      setEmployeesState(updater);
    }
  }, []);

  const addProduct = useCallback(async (data) => {
    const product = await api.products.create(data);
    setProducts((prev) => [...prev, product]);
    return product;
  }, []);

  const updateProduct = useCallback(async (id, data) => {
    const product = await api.products.update(id, data);
    setProducts((prev) => prev.map((p) => (p.id === id ? product : p)));
    return product;
  }, []);

  const deleteProduct = useCallback(async (id) => {
    try {
      await api.products.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('deleteProduct error:', err);
    }
  }, []);

  const addInvoice = useCallback(async (data) => {
    try {
      const invoice = await api.invoices.create(data);
      setInvoices((prev) => [...prev, invoice]);
      return invoice;
    } catch (err) {
      console.error('addInvoice error:', err);
    }
  }, []);

  const addDebtInvoice = useCallback(async (data) => {
    try {
      const debt = await api.debts.create(data);
      setDebtInvoices((prev) => [...prev, debt]);
      return debt;
    } catch (err) {
      console.error('addDebtInvoice error:', err);
    }
  }, []);

  const payDebt = useCallback(async (debtId, paymentAmount) => {
    try {
      const updated = await api.debts.pay(debtId, paymentAmount);
      setDebtInvoices((prev) =>
        prev.map((d) => (d.id === debtId ? updated : d))
      );
    } catch (err) {
      console.error('payDebt error:', err);
    }
  }, []);

  const addCustomer = useCallback(async (data) => {
    try {
      const customer = await api.customers.create(data);
      setCustomers((prev) => [...prev, customer]);
      return customer;
    } catch (err) {
      console.error('addCustomer error:', err);
    }
  }, []);

  const updateCustomer = useCallback(async (id, data) => {
    try {
      const customer = await api.customers.update(id, data);
      setCustomers((prev) => prev.map((c) => (c.id === id ? customer : c)));
    } catch (err) {
      console.error('updateCustomer error:', err);
    }
  }, []);

  const addSupplier = useCallback(async (data) => {
    try {
      const supplier = await api.suppliers.create(data);
      setSuppliers((prev) => [...prev, supplier]);
      return supplier;
    } catch (err) {
      console.error('addSupplier error:', err);
    }
  }, []);

  const updateSupplier = useCallback(async (id, data) => {
    try {
      const supplier = await api.suppliers.update(id, data);
      setSuppliers((prev) => prev.map((s) => (s.id === id ? supplier : s)));
    } catch (err) {
      console.error('updateSupplier error:', err);
    }
  }, []);

  const deleteSupplier = useCallback(async (id) => {
    try {
      await api.suppliers.delete(id);
      setSuppliers((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error('deleteSupplier error:', err);
    }
  }, []);

  const value = {
    products, setProducts, addProduct, updateProduct, deleteProduct,
    categories, setCategories,
    customers, setCustomers, addCustomer, updateCustomer,
    debtInvoices, setDebtInvoices, addDebtInvoice, payDebt,
    invoices, setInvoices, addInvoice,
    employees, setEmployees,
    suppliers, setSuppliers, addSupplier, updateSupplier, deleteSupplier,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}

export default DataContext;
