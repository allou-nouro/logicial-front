import React, { createContext, useContext, useReducer, useCallback } from 'react';

const NotificationContext = createContext(null);

let nextId = 1;

function notificationReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return [...state, action.payload];
    case 'REMOVE':
      return state.filter((t) => t.id !== action.payload);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

export function NotificationProvider({ children }) {
  const [toasts, dispatch] = useReducer(notificationReducer, []);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = nextId++;
    dispatch({ type: 'ADD', payload: { id, message, type, duration } });
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    dispatch({ type: 'REMOVE', payload: id });
  }, []);

  const success = useCallback(
    (msg, dur) => addToast(msg, 'success', dur),
    [addToast]
  );
  const error = useCallback(
    (msg, dur) => addToast(msg, 'error', dur),
    [addToast]
  );
  const info = useCallback(
    (msg, dur) => addToast(msg, 'info', dur),
    [addToast]
  );
  const warning = useCallback(
    (msg, dur) => addToast(msg, 'warning', dur),
    [addToast]
  );

  return (
    <NotificationContext.Provider
      value={{ toasts, addToast, removeToast, success, error, info, warning }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotification must be used within NotificationProvider');
  return ctx;
}

export default NotificationContext;
