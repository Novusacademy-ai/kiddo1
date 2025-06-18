import React from 'react';
import { ChatMessage } from '../../types';
import SparklesIcon from '../icons/SparklesIcon'; // Default AI avatar

interface AITutorWidgetProps {
  message: ChatMessage; // A proactive message or last important message
  onClick: () => void; // Action to open full chat or respond
}

const AITutorWidget: React.FC<AITutorWidgetProps> = ({ message, onClick }) => {
  const Avatar = message.avatar || <SparklesIcon className="w-10 h-10 text-sky-400 rounded-full p-2 bg-slate-700" />;
  
  return (
    <div 
      className="bg-slate-800 p-4 sm:p-5 rounded-xl shadow-lg border border-slate-700/80 cursor-pointer hover:border-sky-500/50 transition-colors"
      onClick={onClick}
    >
      <div className="flex items-center mb-3">
         {React.cloneElement(Avatar as React.ReactElement<{ className?: string }>, { className: 'w-8 h-8 mr-3 flex-shrink-0' })}
        <h4 className="text-md sm:text-lg font-semibold text-slate-100">AI Tutor</h4>
      </div>
      
      <div className={`p-3 rounded-lg text-sm ${message.isProactiveSuggestion ? 'bg-sky-600/30 text-sky-200' : 'bg-slate-700 text-slate-300'}`}>
        <p className="leading-relaxed">{message.text}</p>
      </div>
      {/* Could add a small "Chat now" button or similar here if desired */}
    </div>
  );
};

export default AITutorWidget;