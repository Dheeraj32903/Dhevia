import React from 'react';
import { AlertCircle, X } from 'lucide-react';

export const ErrorAlert = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="flex items-center justify-between gap-3 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold mb-4 shadow-2xs">
      <div className="flex items-center gap-2">
        <AlertCircle size={16} className="text-rose-600 shrink-0" />
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-rose-400 hover:text-rose-700 p-0.5 rounded cursor-pointer transition-colors"
          title="Dismiss"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
};

export default ErrorAlert;
