import React from 'react';
import { SubjectProgress, Subject } from '../../types';
import SubjectCard from './SubjectCard';

interface SubjectsSectionProps {
  subjects: SubjectProgress[];
  onSubjectClick: (subject: Subject) => void;
}

const SubjectsSection: React.FC<SubjectsSectionProps> = ({ subjects, onSubjectClick }) => {
  return (
    <div>
      <h3 className="text-xl sm:text-2xl font-semibold text-slate-100 mb-4 sm:mb-5">Your Subjects</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        {subjects.map((subject) => (
          <SubjectCard 
            key={subject.id} 
            subject={subject} 
            onClick={() => onSubjectClick(subject.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default SubjectsSection;
