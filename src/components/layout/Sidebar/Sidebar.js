import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiGrid,
  FiShoppingCart,
  FiPackage,
  FiUsers,
  FiUserPlus,
  FiDollarSign,
  FiPieChart,
  FiSettings,
  FiMenu,
  FiX,
  FiFileText,
  FiTruck,
} from 'react-icons/fi';
import { useAuth } from '../../../store/AuthContext';
import './Sidebar.css';

const menuItems = [
  { path: '/', labelKey: 'dashboard', icon: FiGrid, roles: ['manager'] },
  { path: '/pos', labelKey: 'pos', icon: FiShoppingCart, roles: ['manager', 'employee'] },
  { path: '/products', labelKey: 'products', icon: FiPackage, roles: ['manager', 'employee'] },
  { path: '/customers', labelKey: 'customers', icon: FiUsers, roles: ['manager', 'employee'] },
  { path: '/debts', labelKey: 'debts', icon: FiDollarSign, roles: ['manager', 'employee'] },
  { path: '/employees', labelKey: 'employees', icon: FiUserPlus, roles: ['manager'] },
  { path: '/reports', labelKey: 'reports', icon: FiPieChart, roles: ['manager'] },
  { path: '/invoices', labelKey: 'invoices', icon: FiFileText, roles: ['manager'] },
  { path: '/suppliers', labelKey: 'suppliers', icon: FiTruck, roles: ['manager', 'employee'] },
  { path: '/settings', labelKey: 'settings', icon: FiSettings, roles: ['manager'] },
];

function Sidebar({ collapsed, onToggle }) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { isManager } = useAuth();
  const items = menuItems.map((item) => ({ ...item, label: t(`nav.${item.labelKey}`) }));
  const filteredItems = items.filter((item) =>
    item.roles.some((r) => (r === 'manager' ? isManager : true))
  );

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${!collapsed ? 'open' : ''}`}
        onClick={onToggle}
      />
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="sidebar-header">
          {!collapsed && (
            <div className="sidebar-brand">
              <div className="sidebar-logo">
                <FiShoppingCart />
              </div>
              <span className="sidebar-title">SuperMarket</span>
            </div>
          )}
          <button className="sidebar-toggle" onClick={onToggle}>
            {collapsed ? <FiMenu /> : <FiX />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <button
                key={item.path}
                className={`sidebar-item ${active ? 'sidebar-item-active' : ''}`}
                onClick={() => navigate(item.path)}
                title={collapsed ? item.label : undefined}
              >
                <span className="sidebar-item-icon">
                  <Icon />
                </span>
                {!collapsed && (
                  <span className="sidebar-item-label">{item.label}</span>
                )}
                {active && !collapsed && (
                  <span className="sidebar-item-indicator" />
                )}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
