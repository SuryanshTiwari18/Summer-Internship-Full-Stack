import React from 'react';
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="toast-container-fixed">
      {toasts.map((toast) => {
        let Icon = Info;
        let typeClass = '';

        if (toast.type === 'success') {
          Icon = CheckCircle2;
          typeClass = 'toast-success';
        } else if (toast.type === 'warning') {
          Icon = AlertTriangle;
          typeClass = 'toast-warning';
        } else if (toast.type === 'danger' || toast.type === 'error') {
          Icon = AlertTriangle;
          typeClass = 'toast-danger';
        }

        return (
          <div key={toast.id} className={`glass-card toast-item ${typeClass}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Icon size={18} />
              <span className="toast-message">{toast.message}</span>
            </div>
            <X 
              size={16} 
              className="toast-close-btn" 
              onClick={() => removeToast(toast.id)} 
            />
          </div>
        );
      })}
    </div>
  );
}
