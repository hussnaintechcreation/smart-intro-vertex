import React from 'react';

interface SummaryCardProps {
    title: string;
    value: string;
    change: string;
    changeType: 'increase' | 'decrease';
}

const ArrowUpIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path>
    </svg>
);

const ArrowDownIcon = () => (
     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
    </svg>
);

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, change, changeType }) => {
    const isIncrease = changeType === 'increase';
    const changeColor = isIncrease ? 'text-green-400' : 'text-red-400';

    return (
        <div className="bg-black/20 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-white/10 hover:border-brand-accent/50 transition-all duration-300 transform hover:-translate-y-1 group">
             <div className="absolute -inset-px bg-gradient-to-r from-brand-accent to-brand-secondary rounded-2xl opacity-0 group-hover:opacity-70 transition-opacity duration-300 blur-md"></div>
             <div className="relative">
                <h3 className="text-sm font-medium text-brand-text-secondary">{title}</h3>
                <p className="text-3xl font-bold mt-2 text-brand-text-primary">{value}</p>
                <div className={`flex items-center mt-2 text-sm ${changeColor}`}>
                    {isIncrease ? <ArrowUpIcon /> : <ArrowDownIcon />}
                    <span className="ml-1 font-semibold">{change}</span>
                    <span className="text-brand-text-secondary/80 ml-1">vs last month</span>
                </div>
            </div>
        </div>
    );
};

export default SummaryCard;