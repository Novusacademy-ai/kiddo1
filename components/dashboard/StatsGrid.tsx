import React from 'react';
import { StatCardData } from '../../types';
import StatCard from './StatCard';

interface StatsGridProps {
  stats: StatCardData[];
}

const StatsGrid: React.FC<StatsGridProps> = ({ stats }) => {
  return (
    <div>
      {/* <h3 className="text-xl font-semibold text-slate-200 mb-4">Your Progress At a Glance</h3> */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat) => (
          <StatCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
          />
        ))}
      </div>
    </div>
  );
};

export default StatsGrid;
