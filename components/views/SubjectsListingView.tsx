import React from 'react';
import { SubjectProgress, Subject } from '../../types';
// Button from '../common/Button'; // Not used here directly anymore
import SparklesIcon from '../icons/SparklesIcon'; 
import AcademicCapIcon from '../icons/AcademicCapIcon';
import LightBulbIcon from '../icons/LightBulbIcon';
import CubeIcon from '../icons/CubeIcon';
import BookOpenIcon from '../icons/BookOpenIcon';

interface SubjectsListingViewProps {
  subjectsData: SubjectProgress[];
  onViewSubjectDetail: (subjectName: Subject) => void; 
}

const SubjectDisplayCard: React.FC<{subjectData: SubjectProgress, onViewSubjectDetail: (subjectName: Subject) => void}> = ({ subjectData, onViewSubjectDetail }) => {
  
  const getSubjectIcon = (subjectName: Subject, className: string = "w-8 h-8") => {
    switch(subjectName) {
      case Subject.Maths: return <AcademicCapIcon className={`${className} text-blue-400`} />;
      case Subject.Physics: return <CubeIcon className={`${className} text-purple-400`} />;
      case Subject.Chemistry: return <LightBulbIcon className={`${className} text-green-400`} />;
      case Subject.Biology: return <BookOpenIcon className={`${className} text-yellow-400`} />;
      case Subject.Coding: return <SparklesIcon className={`${className} text-red-400`} />;
      default: return <AcademicCapIcon className={`${className} text-slate-400`} />;
    }
  };

  return (
    // Updated to use onViewSubjectDetail to navigate to the new SubjectDetailView
    <div 
        className={`bg-slate-800 p-5 sm:p-6 rounded-xl shadow-xl border ${subjectData.colorAccent || 'border-slate-700'} hover:shadow-2xl hover:border-sky-500/70 transition-all duration-300 cursor-pointer group transform hover:-translate-y-1`}
        onClick={() => onViewSubjectDetail(subjectData.id)}
        role="button"
        tabIndex={0}
        onKeyPress={(e) => (e.key === 'Enter' || e.key === ' ') && onViewSubjectDetail(subjectData.id)}
        aria-label={`View details for ${subjectData.name}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          {getSubjectIcon(subjectData.id, "w-7 h-7 sm:w-8 sm:h-8 mr-3")}
          <div>
            <h3 className="text-xl sm:text-2xl font-semibold text-slate-100 group-hover:text-sky-400 transition-colors">{subjectData.name}</h3>
            <p className="text-xs sm:text-sm text-slate-400">{subjectData.tagline}</p>
          </div>
        </div>
        <div className="text-sky-400 group-hover:translate-x-1 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
        </div>
      </div>
       <div className="w-full bg-slate-700 rounded-full h-2 sm:h-2.5 mb-2 overflow-hidden">
        <div 
          className="bg-sky-500 h-full rounded-full transition-all duration-500 ease-out" 
          style={{ width: `${subjectData.progress}%` }}
        ></div>
      </div>
      <p className="text-xs text-slate-500">
        Progress: <span className="text-sky-400 font-medium">{subjectData.progress}%</span> | Next: <span className="text-slate-300 font-medium">{subjectData.nextTopic}</span>
      </p>
      
      {subjectData.sampleTopics && subjectData.sampleTopics.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-slate-400 mb-1 mt-3 pt-2 border-t border-slate-700/50">Quick Topics:</h4>
          <ul className="space-y-0.5">
            {subjectData.sampleTopics.slice(0, 2).map(topic => ( // Show only a couple as quick links
              <li key={topic} className="text-xs text-slate-500 group-hover:text-sky-500 transition-colors">
                  › {topic}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};


const SubjectsListingView: React.FC<SubjectsListingViewProps> = ({ subjectsData, onViewSubjectDetail }) => {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-2xl sm:text-3xl font-semibold text-sky-400 mb-6 sm:mb-8 text-center sm:text-left">
        Explore Subjects
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {subjectsData.map(subject => (
          <SubjectDisplayCard 
            key={subject.id} 
            subjectData={subject} 
            onViewSubjectDetail={onViewSubjectDetail}
          />
        ))}
      </div>
       <div className="mt-12 text-center p-6 sm:p-8 bg-slate-800/70 rounded-xl shadow-lg border border-slate-700/70 max-w-2xl mx-auto">
          <AcademicCapIcon className="w-12 h-12 mx-auto text-slate-500 mb-4" />
          <h3 className="text-lg sm:text-xl font-semibold text-slate-200 mb-2">Your Learning Journey Starts Here</h3>
          <p className="text-sm sm:text-base text-slate-400">
            Select any subject card above to view its detailed curriculum and explore specific topics. For each topic, Learnova will provide AI-curated resources tailored to your learning style.
          </p>
        </div>
    </div>
  );
};

export default SubjectsListingView;
