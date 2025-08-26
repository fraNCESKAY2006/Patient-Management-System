import React from 'react';

interface SmallStatCardProps {
    title: string;
    value: string;
    icon: React.ReactNode;
}

const SmallStatCard: React.FC<SmallStatCardProps> = ({ title, value, icon }) => {
    return (
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-sm font-medium">{title}</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
            </div>
            <div className="text-blue-600 bg-blue-100 p-3 rounded-lg">
                {icon}
            </div>
        </div>
    );
}

export default SmallStatCard;