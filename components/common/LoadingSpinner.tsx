import React from 'react';

interface LoadingSpinnerProps {
  size?: string;
  color?: string;
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'w-4 h-4', 
  color = 'text-primary', 
  className = '' 
}) => {
  return (
    <div className={`relative ${size} ${className}`}>
      <div className={`absolute inset-0 rounded-full border-2 border-current opacity-20 ${color}`}></div>
      <div className={`absolute inset-0 rounded-full border-2 border-t-transparent border-current animate-spin ${color}`}></div>
    </div>
  );
};

export default LoadingSpinner;
