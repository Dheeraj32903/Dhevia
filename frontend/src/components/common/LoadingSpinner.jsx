import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ text = 'Loading data...', fullScreen = false }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center w-full ${
        fullScreen ? 'min-h-[60vh]' : 'py-12 px-4'
      }`}
    >
      <Loader2 size={36} className="text-indigo-600 animate-spin" />
      {text && (
        <p className="mt-3 text-xs font-semibold text-slate-500 tracking-wide">
          {text}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;
