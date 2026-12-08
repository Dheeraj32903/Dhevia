import React from 'react';
import { Link } from 'react-router-dom';

export const AdminKpiCard = ({
  icon: Icon,
  iconBg = 'bg-indigo-50',
  iconColor = 'text-indigo-600',
  label,
  value,
  supportingText,
  to
}) => {
  const content = (
    <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all group h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            {label}
          </span>
          <div className={`w-10 h-10 rounded-xl ${iconBg} ${iconColor} flex items-center justify-center transition-transform group-hover:scale-105`}>
            {Icon && <Icon size={20} />}
          </div>
        </div>
        <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-1">
          {value}
        </div>
      </div>
      {supportingText && (
        <div className="text-xs text-slate-500 font-medium pt-2 border-t border-gray-100/80 mt-2">
          {supportingText}
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block text-decoration-none h-full">
        {content}
      </Link>
    );
  }

  return content;
};

export default AdminKpiCard;
