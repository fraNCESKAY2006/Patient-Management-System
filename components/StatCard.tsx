import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  label: string;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'violet';
}

const colorClasses = {
  blue: {
    bg: 'bg-blue-500',
    iconBg: 'bg-blue-600',
  },
  green: {
    bg: 'bg-green-500',
    iconBg: 'bg-green-600',
  },
  violet: {
    bg: 'bg-violet-500',
    iconBg: 'bg-violet-600',
  },
};

const StatCard: React.FC<StatCardProps> = ({ title, value, label, icon, color }) => {
  const classes = colorClasses[color];

  return (
    <div className={`${classes.bg} text-white rounded-xl p-6 flex justify-between items-start shadow-lg`}>
      <div>
        <p className="text-sm font-medium opacity-80">{title}</p>
        <p className={`text-5xl font-bold mt-2 ${value === '∞' ? 'font-sans' : ''}`}>{value}</p>
        <p className="text-sm font-medium opacity-80 mt-2">{label}</p>
      </div>
      <div className={`${classes.iconBg} p-3 rounded-lg`}>
        {icon}
      </div>
    </div>
  );
};

export default StatCard;