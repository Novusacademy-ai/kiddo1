import React from 'react';
import { LearningStyle, ChatMessage } from '../../types';
import LearningStyleWidget from './LearningStyleWidget';
import AITutorWidget from './AITutorWidget';

interface DashboardRightSidebarProps {
  selectedLearningStyle: LearningStyle;
  onLearningStyleChange: (style: LearningStyle) => void;
  learningStyleOptions: LearningStyle[];
  aiTutorMessage: ChatMessage;
  onAITutorWidgetClick: () => void;
}

const DashboardRightSidebar: React.FC<DashboardRightSidebarProps> = ({
  selectedLearningStyle,
  onLearningStyleChange,
  learningStyleOptions,
  aiTutorMessage,
  onAITutorWidgetClick,
}) => {
  return (
    <aside className="space-y-6 sm:space-y-8">
      <LearningStyleWidget
        currentStyle={selectedLearningStyle}
        onStyleChange={onLearningStyleChange}
        options={learningStyleOptions}
      />
      <AITutorWidget 
        message={aiTutorMessage}
        onClick={onAITutorWidgetClick}
      />
    </aside>
  );
};

export default DashboardRightSidebar;
