import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../store/AuthContext';
import { DataProvider } from '../store/DataContext';
import { SettingsProvider } from '../store/SettingsContext';
import { NotificationProvider } from '../store/NotificationContext';
import AppRouter from '../router/AppRouter';
import ToastContainer from '../components/ui/Toast/ToastContainer';
import { useNotification } from '../store/NotificationContext';

function ToastHandler() {
  const { toasts, removeToast } = useNotification();
  return <ToastContainer toasts={toasts} onClose={removeToast} />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <SettingsProvider>
            <NotificationProvider>
              <AppRouter />
              <ToastHandler />
            </NotificationProvider>
          </SettingsProvider>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
