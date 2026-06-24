import React from 'react';
import Toast from './Toast';
import './ToastContainer.css';

function ToastContainer({ toasts = [], onClose }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onClose={onClose}
        />
      ))}
    </div>
  );
}

export default ToastContainer;
