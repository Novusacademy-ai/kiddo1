import React from 'react';
import Button from '../common/Button';
import SparklesIcon from '../icons/SparklesIcon'; // Or another relevant icon

interface WelcomeBannerProps {
  userName: string;
  onStartLearning: () => void;
}

const WelcomeBanner: React.FC<WelcomeBannerProps> = ({ userName, onStartLearning }) => {
  return (
    <div className="p-6 sm:p-8 rounded-xl shadow-2xl text-white overflow-hidden relative"
         style={{ background: 'linear-gradient(105deg, #673ab7 0%, #2196f3 100%)' }}>
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'52\' height=\'26\' viewBox=\'0 0 52 26\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M10 10c0-2.21-1.79-4-4-4-3.314 0-6-2.686-6-6h2c0 2.21 1.79 4 4 4 3.314 0 6 2.686 6 6 0 2.21 1.79 4 4 4 3.314 0 6 2.686 6 6 0 2.21 1.79 4 4 4v2c-3.314 0-6-2.686-6-6 0-2.21-1.79-4-4-4-3.314 0-6-2.686-6-6zm25.464-1.95l8.486 8.486-1.414 1.414-8.486-8.486 1.414-1.414z\' /%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>
      <div className="relative z-10">
        <h2 className="text-2xl sm:text-3xl font-bold mb-2">
          Welcome back, <span className="text-yellow-300">{userName || 'Learner'}!</span>
        </h2>
        <p className="text-slate-200 mb-6 text-sm sm:text-base">
          Your AI learning assistant is ready to help you master new concepts today.
        </p>
        <Button 
          onClick={onStartLearning}
          variant="primary"
          size="lg"
          className="bg-white hover:bg-slate-100 text-sky-600 font-semibold !px-6 !py-3 shadow-lg"
          leftIcon={<SparklesIcon className="w-5 h-5 mr-2" />}
        >
          Start Learning with AI
        </Button>
      </div>
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-sky-400/30 rounded-full filter blur-2xl"></div>
      <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-purple-500/30 rounded-full filter blur-3xl"></div>
    </div>
  );
};

export default WelcomeBanner;