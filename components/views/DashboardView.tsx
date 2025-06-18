import React from 'react';
import { StatCardData, SubjectProgress, LearningStyle, ChatMessage, Subject } from '../../types';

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
    <div className="min-h-screen bg-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-12">
          <div className="card-glass rounded-3xl p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-full blur-3xl"></div>
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row items-center justify-between">
                <div className="text-center md:text-left mb-6 md:mb-0">
                  <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                    Welcome back, <span className="gradient-text">{userName}</span>! 👋
                  </h1>
                  <p className="text-xl text-gray-300 mb-6">
                    Ready to continue your learning journey? Your AI tutor is waiting.
                  </p>
                  <button
                    onClick={onStartLearningWithAI}
                    className="btn-gradient px-8 py-4 rounded-2xl text-white font-semibold hover:shadow-purple-500/25 transition-all duration-300 flex items-center space-x-2"
                  >
                    <span>✨</span>
                    <span>Start Learning with AI</span>
                  </button>
                </div>
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center animate-float">
                    <span className="text-6xl">🚀</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {statsData.map((stat, index) => (
            <div
              key={stat.id}
              className="card-glass rounded-2xl p-6 hover-lift animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getStatGradient(stat.id)} flex items-center justify-center`}>
                  {stat.icon}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-gray-400">{stat.label}</div>
                </div>
              </div>
              <div className="w-full bg-gray-700/50 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full progress-gradient`}
                  style={{ width: `${Math.random() * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Subjects Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Your Subjects</h2>
              <button className="text-purple-400 hover:text-purple-300 text-sm font-medium">
                View All →
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {subjectsProgressData.slice(0, 4).map((subject, index) => (
                <div
                  key={subject.id}
                  onClick={() => onSubjectCardClick(subject.id)}
                  className="card-glass rounded-2xl p-6 cursor-pointer hover-lift animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getSubjectGradient(subject.id)} flex items-center justify-center`}>
                      {subject.icon || <span className="text-2xl">📚</span>}
                    </div>
                    <span className="text-xs bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full">
                      {subject.progress}% Complete
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-white mb-2">{subject.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{subject.tagline}</p>
                  
                  <div className="w-full bg-gray-700/50 rounded-full h-2 mb-3">
                    <div 
                      className="h-2 rounded-full progress-gradient transition-all duration-500"
                      style={{ width: `${subject.progress}%` }}
                    ></div>
                  </div>
                  
                  <p className="text-xs text-gray-500">
                    Next: <span className="text-gray-300">{subject.nextTopic}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Learning Style Widget */}
            <div className="card-glass rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <span className="mr-2">🎯</span>
                Learning Style
              </h3>
              
              <select
                value={selectedLearningStyle}
                onChange={(e) => onLearningStyleChange(e.target.value as LearningStyle)}
                className="w-full input-glass rounded-xl px-4 py-3 text-white focus-ring"
              >
                {learningStyleOptions.map((style) => (
                  <option key={style} value={style} className="bg-gray-800">
                    {style}
                  </option>
                ))}
              </select>
              
              <p className="text-gray-400 text-sm mt-3">
                Your learning experience is optimized for {selectedLearningStyle.toLowerCase()} learners.
              </p>
            </div>

            {/* AI Tutor Widget */}
            <div 
              onClick={onAITutorWidgetClick}
              className="card-glass rounded-2xl p-6 cursor-pointer hover-lift"
            >
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center mr-3">
                  <span className="text-lg">🤖</span>
                </div>
                <h3 className="text-lg font-semibold text-white">AI Tutor</h3>
              </div>
              
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
                <p className="text-purple-200 text-sm leading-relaxed">
                  {aiTutorMessage.text}
                </p>
              </div>
              
              <button className="w-full mt-4 btn-glass rounded-xl py-2 text-sm font-medium text-white">
                Start Conversation →
              </button>
            </div>

            {/* Quick Actions */}
            <div className="card-glass rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
              
              <div className="space-y-3">
                <button className="w-full btn-glass rounded-xl py-3 text-sm font-medium text-white flex items-center justify-center space-x-2">
                  <span>📝</span>
                  <span>Generate Notes</span>
                </button>
                
                <button className="w-full btn-glass rounded-xl py-3 text-sm font-medium text-white flex items-center justify-center space-x-2">
                  <span>🧠</span>
                  <span>Take Quiz</span>
                </button>
                
                <button className="w-full btn-glass rounded-xl py-3 text-sm font-medium text-white flex items-center justify-center space-x-2">
                  <span>📊</span>
                  <span>View Progress</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper functions for gradients
const getStatGradient = (id: string) => {
  const gradients = {
    streak: 'from-red-500 to-pink-500',
    mastered: 'from-yellow-500 to-orange-500',
    studyTime: 'from-purple-500 to-indigo-500',
    quizScore: 'from-green-500 to-emerald-500',
  };
  return gradients[id as keyof typeof gradients] || 'from-gray-500 to-gray-600';
};

const getSubjectGradient = (subject: Subject) => {
  const gradients = {
    [Subject.Maths]: 'from-blue-500 to-cyan-500',
    [Subject.Physics]: 'from-purple-500 to-pink-500',
    [Subject.Chemistry]: 'from-green-500 to-emerald-500',
    [Subject.Biology]: 'from-yellow-500 to-orange-500',
    [Subject.Coding]: 'from-red-500 to-pink-500',
  };
  return gradients[subject] || 'from-gray-500 to-gray-600';
};

export default DashboardView;