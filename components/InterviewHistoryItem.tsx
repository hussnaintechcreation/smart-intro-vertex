import React from 'react';
import { Interview } from '../types';
// FIX: Corrected the import path for the icons module.
import { CalendarIcon } from './icons';

interface InterviewHistoryItemProps {
    interview: Interview;
    onViewAnalysis: (interview: Interview) => void;
}

const InterviewHistoryItem: React.FC<InterviewHistoryItemProps> = ({ interview, onViewAnalysis }) => {
    return (
        <div className="bg-black/20 p-4 rounded-lg border border-white/10 flex items-center justify-between gap-4 flex-wrap">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-grow items-center">
                <div className="flex items-center gap-2 text-sm text-brand-text-secondary">
                    <CalendarIcon className="w-4 h-4 text-brand-text-secondary/80 shrink-0"/>
                    <strong>{interview.date}</strong>
                </div>
                <div className="font-semibold col-span-2 sm:col-span-1">{interview.role}</div>
                <div>
                     <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                        interview.status === 'Completed' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                     }`}>
                        {interview.status}
                    </span>
                </div>
                <div className={`font-bold text-right sm:text-left ${interview.score > 80 ? 'text-green-400' : interview.score > 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                    Score: {interview.score}%
                </div>
            </div>
            <div className="relative group">
                <button 
                    onClick={() => onViewAnalysis(interview)}
                    className="bg-brand-accent/20 text-brand-accent-light px-3 py-1 rounded-md font-semibold text-sm hover:bg-brand-accent/40 transition-colors whitespace-nowrap"
                >
                    View Analysis
                </button>
                <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                    Click to reveal AI-generated feedback
                </span>
            </div>
        </div>
    );
};

export default InterviewHistoryItem;
