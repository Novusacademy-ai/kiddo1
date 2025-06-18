import React from 'react';
import { SubjectProgress, SubjectCurriculumTopic, Subject } from '../../types';
import AcademicCapIcon from '../icons/AcademicCapIcon';
import LightBulbIcon from '../icons/LightBulbIcon';
import CubeIcon from '../icons/CubeIcon';
import BookOpenIcon from '../icons/BookOpenIcon';
import SparklesIcon from '../icons/SparklesIcon';

interface SubjectDetailViewProps {
  subject: SubjectProgress; // Contains curriculumTopics
  onSelectTopic: (topic: SubjectCurriculumTopic) => void;
}

const getSubjectIcon = (subjectName: Subject, className: string = "w-10 h-10") => {
    switch(subjectName) {
      case Subject.Maths: return <AcademicCapIcon className={`${className} text-blue-400`} />;
      case Subject.Physics: return <CubeIcon className={`${className} text-purple-400`} />;
      case Subject.Chemistry: return <LightBulbIcon className={`${className} text-green-400`} />;
      case Subject.Biology: return <BookOpenIcon className={`${className} text-yellow-400`} />;
      case Subject.Coding: return <SparklesIcon className={`${className} text-red-400`} />;
      default: return <AcademicCapIcon className={`${className} text-slate-400`} />;
    }
  };

const SubjectDetailView: React.FC<SubjectDetailViewProps> = ({ subject, onSelectTopic }) => {
  if (!subject) {
    return <div className="p-8 text-center text-red-500">Subject data not available.</div>;
  }
  
  const topics = subject.curriculumTopics || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8 p-6 bg-slate-800 rounded-xl shadow-xl border border-slate-700/80 flex items-center">
        {getSubjectIcon(subject.id, "w-12 h-12 sm:w-16 sm:h-16 mr-4 sm:mr-6 flex-shrink-0")}
        <div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-sky-400">{subject.name}</h2>
          <p className="text-sm sm:text-md text-slate-400 mt-1">{subject.tagline}</p>
        </div>
      </div>

      <h3 className="text-xl sm:text-2xl font-semibold text-slate-100 mb-6">Curriculum Topics:</h3>
      
      {topics.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {topics.map((topic) => (
            <button
              key={topic.id}
              onClick={() => onSelectTopic(topic)}
              className="block w-full p-4 sm:p-5 text-left bg-slate-800 rounded-lg shadow-md hover:bg-slate-700/70 border border-slate-700 hover:border-sky-500/60 transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-75 transform hover:-translate-y-0.5"
              aria-label={`Learn about ${topic.title}`}
            >
              <h4 className="text-md sm:text-lg font-semibold text-sky-300 mb-1">{topic.title}</h4>
              {topic.description && <p className="text-xs sm:text-sm text-slate-400">{topic.description}</p>}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-slate-400 text-center py-6">No specific curriculum topics defined for this subject yet. You can still use the AI Chat Assistant or general Learning Resources!</p>
      )}

      <div className="mt-12 text-center p-6 bg-slate-800/70 rounded-xl shadow-lg border border-slate-700/70 max-w-2xl mx-auto">
          <BookOpenIcon className="w-12 h-12 mx-auto text-slate-500 mb-4" />
          <h3 className="text-lg sm:text-xl font-semibold text-slate-200 mb-2">Ready to Dive In?</h3>
          <p className="text-sm sm:text-base text-slate-400">
            Click on any topic above to get AI-curated learning materials, including video suggestions, visual aid ideas, and key concepts, all tailored to your preferred learning style.
          </p>
      </div>
    </div>
  );
};

export default SubjectDetailView;
