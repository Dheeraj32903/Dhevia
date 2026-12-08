import React from 'react';

export const AdminEmptyState = ({
  icon: Icon,
  title = 'No records found',
  description = 'No matching data matches your query or current platform state.',
  action
}) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200/90 text-center py-16 px-6 shadow-xs">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 border border-slate-200/80 flex items-center justify-center mx-auto mb-3">
          <Icon size={24} />
        </div>
      )}
      <h3 className="text-sm font-bold text-slate-900 mb-1">{title}</h3>
      <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed mb-4">
        {description}
      </p>
      {action && <div className="flex justify-center">{action}</div>}
    </div>
  );
};

export default AdminEmptyState;
