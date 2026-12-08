import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Home, ArrowLeft } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 p-8 text-center shadow-xs">
        <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={30} />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 mb-1 font-heading">404</h1>
        <h3 className="text-base font-bold text-slate-800 mb-2">Page Not Found</h3>
        <p className="text-xs text-slate-500 mb-6 max-w-xs mx-auto">
          The page you are looking for doesn't exist, has been moved, or is temporarily unavailable.
        </p>
        <div className="flex gap-2 justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs"
          >
            <Home size={14} />
            <span>Return Home</span>
          </Link>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-slate-700 rounded-lg text-xs font-semibold"
          >
            <ArrowLeft size={14} />
            <span>Explore Events</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
