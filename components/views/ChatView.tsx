import React, { useEffect, useRef } from 'react';
import { ChatMessage, Subject, LearningStyle } from '../../types';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import SparklesIcon from '../icons/SparklesIcon';
import PaperAirplaneIcon from '../icons/PaperAirplaneIcon';
import UserCircleIcon from '../icons/UserCircleIcon';
import { APP_NAME } from '../../constants';

interface ChatViewProps {
  chatMessages: ChatMessage[];
  userInput: string;
  onUserInput: (input: string) => void;
  onSendMessage: () => Promise<void>;
  isAiLoading: boolean;
  aiError: string | null;
  useGoogleSearch: boolean;
  onToggleGoogleSearch: () => void;
  selectedSubject: Subject;
  selectedLearningStyle: LearningStyle;
}

const ChatView: React.FC<ChatViewProps> = ({
  chatMessages,
  userInput,
  onUserInput,
  onSendMessage,
  isAiLoading,
  aiError,
  useGoogleSearch,
  onToggleGoogleSearch,
  selectedSubject,
  selectedLearningStyle,
}) => {
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Initial welcome message handling might need to be adjusted based on when this view is mounted
  // For now, assuming App.tsx handles the initial message when switching to this view.

  return (
    <div className="flex flex-col h-full p-4 sm:p-6 bg-slate-850">
      {aiError && ( 
            <div className="mb-4 p-3 bg-red-600 border border-red-700 text-white rounded-md shadow-lg">
              <strong className="font-semibold">Chat Error:</strong> {aiError}
            </div>
      )}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-700">
        <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-sky-400">AI Chat Assistant</h2>
            <p className="text-xs text-slate-400">Subject: {selectedSubject} | Style: {selectedLearningStyle}</p>
        </div>
        <label htmlFor="google-search-toggle-chat" className="flex items-center cursor-pointer">
            <div className="relative">
                <input 
                    type="checkbox" 
                    id="google-search-toggle-chat" 
                    className="sr-only" 
                    checked={useGoogleSearch} 
                    onChange={onToggleGoogleSearch}
                />
                <div className={`block w-10 h-6 rounded-full ${useGoogleSearch ? 'bg-sky-500' : 'bg-slate-600'}`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${useGoogleSearch ? 'translate-x-full' : ''}`}></div>
            </div>
            <div className="ml-3 text-sm text-slate-300">
                Google Search
            </div>
        </label>
      </div>
      
      <div className="flex-1 space-y-4 overflow-y-auto pr-2 pb-4 mb-4">
        {chatMessages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xl p-3 rounded-xl shadow ${
                msg.sender === 'user' ? 'bg-sky-600 text-white rounded-br-none' : 
                msg.sender === 'ai' ? 'bg-slate-700 text-slate-100 rounded-bl-none' : 
                'bg-yellow-500 text-slate-900 rounded-bl-none' // System messages
              }`}
            >
              <div className="flex items-start text-sm mb-1">
                {msg.sender === 'user' && <UserCircleIcon className="w-5 h-5 mr-2 flex-shrink-0" />}
                {msg.sender === 'ai' && <SparklesIcon className="w-5 h-5 mr-2 text-sky-400 flex-shrink-0" />}
                <span className="font-semibold">
                  {msg.sender === 'user' ? 'You' : msg.sender === 'ai' ? APP_NAME : 'System'}
                </span>
                <span className="text-xs text-slate-400 ml-2 pt-0.5">{msg.timestamp.toLocaleTimeString()}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
        {isAiLoading && chatMessages[chatMessages.length -1]?.sender !== 'ai' && (
           <div className="flex justify-start">
             <div className="max-w-xl p-3 rounded-lg shadow bg-slate-700 text-slate-100 rounded-bl-none">
               <div className="flex items-center">
                 <SparklesIcon className="w-5 h-5 mr-2 text-sky-400 flex-shrink-0" />
                 <span className="font-semibold">{APP_NAME}</span>
                 <LoadingSpinner size="sm" color="primary" className="ml-2" />
               </div>
             </div>
           </div>
        )}
        <div ref={chatBottomRef} />
      </div>
      <div className="mt-auto sticky bottom-0 py-2 bg-slate-850"> {/* Ensure this doesn't get cut off if parent has padding */}
        <div className="flex items-center space-x-2 border border-slate-700 rounded-lg p-1 bg-slate-750 focus-within:ring-2 focus-within:ring-sky-500">
          <input
            type="text"
            value={userInput}
            onChange={(e) => onUserInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !isAiLoading && onSendMessage()}
            placeholder={`Ask ${APP_NAME} anything...`}
            className="flex-1 p-3 bg-transparent text-slate-100 focus:outline-none placeholder-slate-400"
            disabled={isAiLoading}
            aria-label="Chat input"
          />
          <Button onClick={onSendMessage} disabled={isAiLoading || !userInput.trim()} size="md" className="!py-3">
            {isAiLoading ? <LoadingSpinner size="sm" color="primary" /> : <PaperAirplaneIcon className="w-5 h-5" />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatView;