import React from 'react';
import { StatCardData, SubjectProgress, LearningStyle, ChatMessage, Subject } from '../../types';
import WelcomeBanner from './WelcomeBanner';
import StatsGrid from './StatsGrid';
import SubjectsSection from './SubjectsSection';
import DashboardRightSidebar from './DashboardRightSidebar';

interface DashboardViewProps {
  userName: string;
  statsData: StatCardData[];
  subjectsProgressData: SubjectProgress[];
  selectedLearningStyle: LearningStyle;
  onLearningStyleChange: (style: LearningStyle) => void;
  learningStyleOptions: LearningStyle[];
  aiTutorMessage: ChatMessage;
  onStartLearningWithAI: () => void;
  onSubjectCardClick: (subject: Subject) => void;
  onAITutorWidgetClick: () => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({
  userName,
  statsData,
  subjectsProgressData,
  selectedLearningStyle,
  onLearningStyleChange,
  learningStyleOptions,
  aiTutorMessage,
  onStartLearningWithAI,
  onSubjectCardClick,
  onAITutorWidgetClick,
}) => {
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 min-h-full">
      <WelcomeBanner userName={userName} onStartLearning={onStartLearningWithAI} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          <StatsGrid stats={statsData} />
          <SubjectsSection 
            subjects={subjectsProgressData} 
            onSubjectClick={onSubjectCardClick} 
          />
        </div>
        <div className="lg:col-span-1 space-y-6 sm:space-y-8">
          <DashboardRightSidebar
            selectedLearningStyle={selectedLearningStyle}
            onLearningStyleChange={onLearningStyleChange}
            learningStyleOptions={learningStyleOptions}
            aiTutorMessage={aiTutorMessage}
            onAITutorWidgetClick={onAITutorWidgetClick}
          />
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
