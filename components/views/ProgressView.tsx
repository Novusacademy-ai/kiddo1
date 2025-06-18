import React from 'react';
import { UserProgress, Subject } from '../../types';
import ClockIcon from '../icons/ClockIcon';
import FlameIcon from '../icons/FlameIcon';
import TrophyIcon from '../icons/TrophyIcon';
import PresentationChartLineIcon from '../icons/PresentationChartLineIcon';
import AcademicCapIcon from '../icons/AcademicCapIcon';
import LightBulbIcon from '../icons/LightBulbIcon';
import CubeIcon from '../icons/CubeIcon';
import BookOpenIcon from '../icons/BookOpenIcon';
import SparklesIcon from '../icons/SparklesIcon';


interface ProgressViewProps {
  userProgress: UserProgress;
}

const ProgressView: React.FC<ProgressViewProps> = ({ userProgress }) => {
  const calculateAverageScore = (subject?: Subject): string => {
    const scoresToAverage = subject 
      ? userProgress.quizScoresHistory.filter(qs => qs.subject === subject)
      : userProgress.quizScoresHistory;

    if (scoresToAverage.length === 0) return "N/A";
    const totalPercentage = scoresToAverage.reduce((acc, curr) => acc + (curr.score / curr.total) * 100, 0);
    return (totalPercentage / scoresToAverage.length).toFixed(0) + "%";
  };

  const getSubjectIcon = (subject: Subject, className="w-5 h-5 mr-2") => {
    switch(subject) {
      case Subject.Maths: return <AcademicCapIcon className={`${className} text-blue-400`} />;
      case Subject.Physics: return <CubeIcon className={`${className} text-purple-400`} />;
      case Subject.Chemistry: return <LightBulbIcon className={`${className} text-green-400`} />;
      case Subject.Biology: return <BookOpenIcon className={`${className} text-yellow-400`} />;
      case Subject.Coding: return <SparklesIcon className={`${className} text-red-400`} />;
      default: return <AcademicCapIcon className={`${className} text-slate-400`} />;
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      <h2 className="text-2xl sm:text-3xl font-semibold text-sky-400 mb-6 text-center">Your Learning Progress</h2>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatItem icon={<FlameIcon className="w-7 h-7 text-red-400" />} label="Learning Streak" value={`${userProgress.learningStreak} day${userProgress.learningStreak === 1 ? '' : 's'}`} />
        <StatItem icon={<TrophyIcon className="w-7 h-7 text-yellow-400" />} label="Concepts Mastered" value={userProgress.conceptsMastered.toString()} />
        <StatItem icon={<ClockIcon className="w-7 h-7 text-purple-400" />} label="Total Study Time" value={`${(userProgress.studyTimeMinutes / 60).toFixed(1)}h`} />
        <StatItem icon={<PresentationChartLineIcon className="w-7 h-7 text-green-400" />} label="Overall Avg. Score" value={calculateAverageScore()} />
      </div>

      {/* Quiz History */}
      <div className="bg-slate-800 p-4 sm:p-6 rounded-xl shadow-xl border border-slate-700/80">
        <h3 className="text-xl sm:text-2xl font-semibold text-slate-100 mb-4">Quiz History</h3>
        {userProgress.quizScoresHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm text-left text-slate-300">
              <thead className="text-xs text-slate-400 uppercase bg-slate-700/50">
                <tr>
                  <th scope="col" className="px-4 py-3">Date</th>
                  <th scope="col" className="px-4 py-3">Subject</th>
                  <th scope="col" className="px-4 py-3">Topic</th>
                  <th scope="col" className="px-4 py-3">Score</th>
                  <th scope="col" className="px-4 py-3">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {userProgress.quizScoresHistory.slice().reverse().map((quiz, index) => ( 
                  <tr key={index} className="bg-slate-800 border-b border-slate-700 hover:bg-slate-700/70">
                    <td className="px-4 py-3">{new Date(quiz.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 flex items-center">{getSubjectIcon(quiz.subject)} {quiz.subject}</td>
                    <td className="px-4 py-3">{quiz.topic || <span className="italic text-slate-500">General</span>}</td>
                    <td className="px-4 py-3">{quiz.score}/{quiz.total}</td>
                    <td className={`px-4 py-3 font-semibold ${((quiz.score / quiz.total) * 100) >= 70 ? 'text-green-400' : 'text-yellow-400'}`}>
                      {((quiz.score / quiz.total) * 100).toFixed(0)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-slate-400 text-center py-4">No quiz attempts recorded yet. Take a quiz to see your history!</p>
        )}
      </div>
      
      <div className="mt-12 text-center p-8 bg-slate-800 rounded-xl shadow-xl border border-slate-700/70 max-w-xl mx-auto">
          <h3 className="text-xl font-semibold text-slate-200 mb-3">More Insights Coming Soon!</h3>
          <p className="text-slate-400">
            We're working on adding visual charts for your progress over time, detailed breakdowns per subject, and more personalized recommendations based on your performance.
          </p>
        </div>
    </div>
  );
};

const StatItem: React.FC<{icon: React.ReactNode, label: string, value: string}> = ({icon, label, value}) => (
  <div className="bg-slate-800 p-4 rounded-lg shadow-md border border-slate-700 flex items-center space-x-3">
    <div className="p-2 bg-slate-700 rounded-full">
      {icon}
    </div>
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-lg font-semibold text-slate-100">{value}</p>
    </div>
  </div>
);

export default ProgressView;
