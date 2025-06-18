import React from 'react';

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  color?: string; // Tailwind text color class, e.g. text-red-400
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, color = 'text-sky-400' }) => {
  return (
    <div className="bg-slate-800 p-4 sm:p-5 rounded-xl shadow-lg border border-slate-700/80 hover:border-slate-600 transition-all duration-200 ease-in-out transform hover:-translate-y-1">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 bg-slate-700 rounded-full ${color}`}>
          {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: 'w-5 h-5 sm:w-6 sm:h-6' })}
        </div>
      </div>
      <p className="text-2xl sm:text-3xl font-bold text-slate-100 mb-1">{value}</p>
      <p className="text-xs sm:text-sm text-slate-400 truncate" title={label}>{label}</p>
    </div>
  );
};

export default StatCard;