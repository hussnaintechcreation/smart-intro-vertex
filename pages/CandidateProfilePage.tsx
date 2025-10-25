import React, { useState } from 'react';
import { CandidateProfileData, AIAnalysis, Interview } from '../types';
import EditableField from '../components/EditableField';
import PracticeModal from '../components/PracticeModal';
import ProfileAvatar3D from '../3D/ProfileAvatar3D';
import InterviewHistoryItem from '../components/InterviewHistoryItem'; // Import the new component
import CompetencyRadarChart from '../components/CompetencyRadarChart';
// FIX: Corrected the import path for the icons module.
import { SparklesIcon, XIcon, CalendarIcon, BrainCircuitIcon, SmileIcon, MehIcon } from '../components/icons';

const mockProfile: CandidateProfileData = {
    id: '1',
    name: 'Zainab Ahmed',
    fatherName: 'Ahmed Ali',
    gender: 'Female',
    dob: '1998-05-15',
    cnic: '35202-1234567-8',
    photoUrl: '', // Set to empty to test 3D fallback avatar
    interviews: [
        { 
            id: 'i1', date: '2024-07-10', role: 'Senior Frontend Engineer', score: 92, status: 'Completed', 
            analysis: {
                summary: 'Zainab is a highly skilled frontend engineer with deep expertise in React and modern state management. She communicated her thought process clearly and provided optimal solutions to technical challenges.',
                strengths: ['Excellent problem-solving skills', 'Strong communication', 'In-depth knowledge of React hooks and context API'],
                improvements: ['Could elaborate more on testing strategies for micro-frontends'],
                sentiment: 'Positive',
                competencies: [
                    { name: 'React', score: 95 },
                    { name: 'TypeScript', score: 90 },
                    { name: 'Problem Solving', score: 92 },
                    { name: 'Communication', score: 88 },
                    { name: 'State Mgmt', score: 93 },
                    { name: 'Testing', score: 80 },
                ],
            }
        },
        { 
            id: 'i2', date: '2024-06-25', role: 'Frontend Developer (Screening)', score: 88, status: 'Completed',
            analysis: {
                summary: 'Candidate demonstrated strong fundamentals in JavaScript and CSS. Showed good potential and a passion for UI/UX design.',
                strengths: ['Solid grasp of core web technologies', 'Creative approach to UI problems'],
                improvements: ['Experience with large-scale state management libraries is limited'],
                sentiment: 'Positive',
                competencies: [
                    { name: 'JavaScript', score: 90 },
                    { name: 'CSS', score: 85 },
                    { name: 'UI/UX Design', score: 88 },
                    { name: 'HTML5', score: 92 },
                    { name: 'Communication', score: 85 },
                ],
            }
        },
    ]
};

interface CandidateProfilePageProps {
    candidateId: string;
    onBack: () => void;
    onStartInterview: (candidateId: string, candidateName: string) => void;
}

const ScoreGauge: React.FC<{ score: number }> = ({ score }) => {
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (score / 100) * circumference;
    const color = score > 80 ? 'hsl(var(--theme-secondary-light))' : score > 60 ? 'hsl(var(--theme-accent))' : '#f87171';

    return (
        <div className="relative w-24 h-24">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle className="text-white/10" strokeWidth="10" stroke="currentColor" fill="transparent" r="45" cx="50" cy="50" />
                <circle
                    className="transform -rotate-90 origin-center transition-all duration-1000"
                    stroke={color}
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    fill="transparent"
                    r="45"
                    cx="50"
                    cy="50"
                />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold" style={{ color }}>{score}</span>
        </div>
    );
};


const AIAnalysisModal: React.FC<{ analysis: AIAnalysis; onClose: () => void; score: number }> = ({ analysis, onClose, score }) => (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
        <div className="bg-brand-card/80 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl w-full max-w-4xl p-8 m-4 relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">
                <XIcon className="w-6 h-6"/>
            </button>
            <div className="flex items-center gap-3 mb-6 text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-brand-accent-light to-brand-secondary">
                <SparklesIcon className="w-6 h-6 text-brand-accent-light"/>
                AI-Powered Analysis Report
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                <div className="lg:col-span-1 flex flex-col items-center gap-6 p-6 bg-black/20 rounded-lg border border-white/10">
                    <h4 className="font-bold text-brand-text-primary text-lg">Overall Score</h4>
                    <ScoreGauge score={score} />
                    <div className="text-center">
                        <h4 className="font-bold text-brand-text-primary mt-4 mb-2">Sentiment</h4>
                         <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                            analysis.sentiment === 'Positive' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                         }`}>
                           {analysis.sentiment === 'Positive' ? <SmileIcon className="w-4 h-4" /> : <MehIcon className="w-4 h-4" />}
                           {analysis.sentiment}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6 text-brand-text-secondary">
                    <div>
                        <h4 className="font-bold text-brand-text-primary mb-2">Summary</h4>
                        <p className="text-sm leading-relaxed">{analysis.summary}</p>
                    </div>
                     <div>
                        <h4 className="font-bold text-brand-text-primary mb-3 flex items-center gap-2"><BrainCircuitIcon className="w-5 h-5"/>Key Competencies</h4>
                        <div className="h-64">
                            <CompetencyRadarChart data={analysis.competencies} />
                        </div>
                    </div>
                     <div>
                        <h4 className="font-bold text-brand-text-primary mb-2">Key Strengths</h4>
                        <ul className="list-inside space-y-2 text-sm">
                            {analysis.strengths.map((strength, i) => <li key={i} className="flex items-start"><span className="text-green-400 font-bold mr-3 mt-1">&#10003;</span><span>{strength}</span></li>)}
                        </ul>
                    </div>
                     <div>
                        <h4 className="font-bold text-brand-text-primary mb-2">Areas for Improvement</h4>
                        <ul className="list-inside space-y-2 text-sm">
                            {analysis.improvements.map((item, i) => <li key={i} className="flex items-start"><span className="text-yellow-400 font-semibold mr-3 mt-1">&#8226;</span><span>{item}</span></li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </div>
);


const CandidateProfilePage: React.FC<CandidateProfilePageProps> = ({ candidateId, onBack, onStartInterview }) => {
    const [profile, setProfile] = useState<CandidateProfileData>(mockProfile);
    const [isPracticeModalOpen, setPracticeModalOpen] = useState(false);
    const [viewingAnalysis, setViewingAnalysis] = useState<{ analysis: AIAnalysis, score: number } | null>(null);

    const handleSave = (field: keyof Omit<CandidateProfileData, 'id' | 'interviews'>, value: string) => {
        setProfile(prev => ({ ...prev, [field]: value }));
        console.log(`Saving ${field}: ${value}`);
    };

    const handleViewAnalysis = (interview: Interview) => {
        setViewingAnalysis({ analysis: interview.analysis, score: interview.score });
    };

    return (
        <>
            <div className="space-y-8">
                <button onClick={onBack} className="flex items-center gap-2 text-sm text-brand-accent-light hover:underline">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m15 18-6-6 6-6"/></svg>
                    Back to Candidate List
                </button>

                {/* Profile Header */}
                <div className="bg-black/20 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-white/10">
                    <div className="flex items-start gap-6">
                        <div className="w-24 h-24 rounded-full border-4 border-brand-accent-dark flex items-center justify-center shadow-lg shadow-brand-accent/20 overflow-hidden shrink-0">
                             {profile.photoUrl ? (
                                 <img src={profile.photoUrl} alt={profile.name} className="w-full h-full object-cover"/>
                            ) : (
                                <ProfileAvatar3D size={96} />
                            )}
                        </div>
                        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
                            <EditableField label="Full Name" value={profile.name} onSave={(val) => handleSave('name', val)} />
                            <EditableField label="Father's Name" value={profile.fatherName} onSave={(val) => handleSave('fatherName', val)} />
                            <EditableField label="Gender" value={profile.gender} onSave={(val) => handleSave('gender', val)} type="select" options={['Male', 'Female', 'Other']} />
                            <EditableField label="Date of Birth" value={profile.dob} onSave={(val) => handleSave('dob', val)} type="date" />
                            <EditableField label="CNIC" value={profile.cnic} onSave={(val) => handleSave('cnic', val)} />
                        </div>
                    </div>
                </div>

                {/* Interview Actions */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">Interview Actions</h2>
                         <div className="flex items-center gap-4">
                            <button
                                onClick={() => setPracticeModalOpen(true)}
                                className="bg-brand-accent text-brand-dark px-4 py-2 rounded-lg font-bold font-display tracking-wider transition-all duration-300 hover:bg-brand-accent-light hover:shadow-glow-accent text-sm"
                            >
                                Practice Interview
                            </button>
                             <button
                                onClick={() => onStartInterview(profile.id, profile.name)}
                                className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold font-display tracking-wider transition-all duration-300 hover:bg-green-700 text-sm"
                            >
                                Start Live Interview
                            </button>
                        </div>
                    </div>
                </div>

                {/* Detailed Interview Log */}
                <div className="mt-8">
                    <h2 className="text-xl font-bold mb-4">Interview History Log</h2>
                    <div className="space-y-3 bg-black/20 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-white/10">
                        {profile.interviews.map(interview => (
                            <InterviewHistoryItem 
                                key={interview.id} 
                                interview={interview} 
                                onViewAnalysis={() => handleViewAnalysis(interview)} 
                            />
                        ))}
                    </div>
                </div>
            </div>
            <PracticeModal isOpen={isPracticeModalOpen} onClose={() => setPracticeModalOpen(false)} />
            {viewingAnalysis && <AIAnalysisModal analysis={viewingAnalysis.analysis} score={viewingAnalysis.score} onClose={() => setViewingAnalysis(null)} />}
        </>
    );
};

export default CandidateProfilePage;
