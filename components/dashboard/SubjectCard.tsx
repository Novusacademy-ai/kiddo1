import React from 'react';
import { SubjectProgress } from '../../types';
import AcademicCapIcon from '../icons/AcademicCapIcon'; // Default icon

interface SubjectCardProps {
  subject: SubjectProgress;
  onClick: () => void;
}

const SubjectCard: React.FC<SubjectCardProps> = ({ subject, onClick }) => {
  const IconComponent = subject.icon || <AcademicCapIcon className="w-6 h-6 text-slate-400" />;
  
  return (
    <div 
      className={`bg-slate-800 p-4 sm:p-5 rounded-xl shadow-lg border ${subject.colorAccent || 'border-slate-700'} hover:shadow-xl hover:border-sky-500/50 transition-all duration-200 ease-in-out cursor-pointer group transform hover:-translate-y-1`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 rounded-full bg-slate-700/70`}>
           {React.cloneElement(IconComponent as React.ReactElement<{ className?: string }>, { className: 'w-6 h-6 sm:w-7 sm:h-7' })}
        </div>
        <span className="text-xs bg-sky-500/20 text-sky-300 px-2 py-1 rounded-full font-medium">
          {subject.progress}% Complete
        </span>
      </div>
      
      <h4 className="text-lg sm:text-xl font-semibold text-slate-100 mb-1 group-hover:text-sky-400 transition-colors">{subject.name}</h4>
      <p className="text-xs sm:text-sm text-slate-400 mb-3 truncate">{subject.tagline}</p>
      
      <div className="w-full bg-slate-700 rounded-full h-2 sm:h-2.5 mb-2 overflow-hidden">
        <div 
          className="bg-sky-500 h-full rounded-full transition-all duration-500 ease-out" 
          style={{ width: `${subject.progress}%` }}
        ></div>
      </div>
      <p className="text-xs text-slate-500">
        Next: <span className="text-slate-400 font-medium">{subject.nextTopic}</span>
      </p>
    </div>
  );
};

export default SubjectCard;