import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

const DEFAULT_USER = {
  id: 1,
  name: 'أحمد المدير',
  username: 'admin',
  role: 'manager',
  type: 'مدير',
};

function loadManagerPassword() {
  try {
    return localStorage.getItem('pos_manager_password') || 'admin123';
  } catch {
    return 'admin123';
  }
}

function saveManagerPassword(pwd) {
  try {
    localStorage.setItem('pos_manager_password', pwd);
  } catch {}
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(DEFAULT_USER);
  const [managerPassword, setManagerPassword] = useState(loadManagerPassword);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.users.getAll().then((data) => {
      const mapped = data.map((u) => ({
        ...u,
        type: u.role === 'manager' ? 'مدير' : 'موظف',
      }));
      setUsers(mapped);
    }).catch(() => {});
  }, []);

  const switchUser = useCallback((userId, password, skipPassword = false) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return false;

    if (!skipPassword) {
      if (user.role === 'manager') {
        if (password !== managerPassword) return false;
      } else {
        if (password !== user.password) return false;
      }
    }

    setCurrentUser(user);
    return true;
  }, [users, managerPassword]);

  const changeManagerPassword = useCallback(async (newPassword) => {
    setManagerPassword(newPassword);
    saveManagerPassword(newPassword);
    try {
      await api.users.changePassword('admin', newPassword);
    } catch (err) {
      console.error('changePassword error:', err);
    }
    return true;
  }, []);

  const updateUser = useCallback(async (id, data) => {
    try {
      const updated = await api.users.update(id, data);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updated } : u)));
      if (currentUser?.id === id) {
        setCurrentUser((prev) => ({ ...prev, ...updated }));
      }
    } catch (err) {
      console.error('updateUser error:', err);
    }
  }, [currentUser]);

  const isManager = currentUser?.role === 'manager';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        switchUser,
        changeManagerPassword,
        updateUser,
        isManager, users, managerPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
