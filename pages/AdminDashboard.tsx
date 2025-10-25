import React, { useState } from 'react';
import {
    LayoutDashboardIcon, UsersIcon, FileTextIcon, SparklesIcon, VideoIcon, PaletteIcon, LogOutIcon, MessageSquareTextIcon
} from '../components/icons';
import SummaryCard from '../components/SummaryCard';
import ThemeSelector from '../components/ThemeSelector';
import CandidateListPage from './CandidateListPage';
import CandidateProfilePage from './CandidateProfilePage';
import TemplatesPage from './TemplatesPage';
import AIVideoAnalysisPage from './AIVideoAnalysisPage';
import AIChatPage from './AIChatPage';
import InterviewScreen from './InterviewScreen';
import CandidatePipelineChart from '../components/CandidatePipelineChart'; // Import new chart
import { CandidateStatus, UserRole } from '../types';

interface AdminDashboardProps {
    onLogout: () => void;
    userRole: UserRole | null; // Added userRole
}

type DashboardView = 'summary' | 'candidates' | 'templates' | 'video_analysis' | 'ai_chat';

const navItems = [
    { id: 'summary', label: 'Dashboard', icon: LayoutDashboardIcon },
    { id: 'candidates', label: 'Candidates', icon: UsersIcon },
    { id: 'templates', label: 'Templates', icon: FileTextIcon },
    { id: 'video_analysis', label: 'AI Video Analysis', icon: VideoIcon },
    { id: 'ai_chat', label: 'AI Chat', icon: MessageSquareTextIcon },
];

const pipelineData = [
    { name: CandidateStatus.PENDING, count: 2 },
    { name: CandidateStatus.INTERVIEWING, count: 2 },
    { name: CandidateStatus.OFFERED, count: 2 },
    { name: CandidateStatus.REJECTED, count: 2 },
];

const DashboardSummary: React.FC = () => (
    <div className="space-y-6">
        <div>
             <h2 className="text-2xl font-bold font-display text-brand-text-primary">Dashboard Overview</h2>
             <p className="text-brand-text-secondary">Welcome back, Admin. Here's a summary of your hiring pipeline.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
            <SummaryCard title="Total Candidates" value="152" change="+12" changeType="increase" />
            <SummaryCard title="Interviews This Week" value="28" change="+5" changeType="increase" />
            <SummaryCard title="Offers Extended" value="8" change="-1" changeType="decrease" />
            <SummaryCard title="Avg. Score" value="82%" change="+3%" changeType="increase" />
        </div>
         <div className="mt-8 bg-black/20 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-white/10">
             <h3 className="text-xl font-bold font-display text-brand-text-primary mb-4">Hiring Pipeline Status</h3>
             <div className="h-72">
                 <CandidatePipelineChart data={pipelineData} />
            </div>
        </div>
    </div>
);

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout, userRole }) => {
    const [view, setView] = useState<DashboardView>('summary');
    const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
    const [isThemeSelectorOpen, setThemeSelectorOpen] = useState(false);
    const [interviewCandidate, setInterviewCandidate] = useState<{ id: string, name: string } | null>(null);

    const handleViewCandidate = (candidateId: string) => {
        setSelectedCandidateId(candidateId);
    };

    const handleBackToList = () => {
        setSelectedCandidateId(null);
    };

    const handleStartInterview = (candidateId: string, candidateName: string) => {
        setInterviewCandidate({ id: candidateId, name: candidateName });
    };

    const handleEndInterview = () => {
        setInterviewCandidate(null);
        setSelectedCandidateId(null); // Return to candidate list after interview
        setView('candidates');
    };

    const renderContent = () => {
        if (interviewCandidate) {
            return <InterviewScreen candidateName={interviewCandidate.name} onEndInterview={handleEndInterview} />;
        }
        if (selectedCandidateId) {
            return <CandidateProfilePage candidateId={selectedCandidateId} onBack={handleBackToList} onStartInterview={handleStartInterview} />;
        }
        switch (view) {
            case 'candidates':
                return <CandidateListPage onViewCandidate={handleViewCandidate} onBackToDashboard={() => setView('summary')} />;
            case 'templates':
                return <TemplatesPage />;
            case 'video_analysis':
                return <AIVideoAnalysisPage />;
            case 'ai_chat':
                return <AIChatPage />;
            case 'summary':
            default:
                return <DashboardSummary />;
        }
    };
    
    // If in an interview, render a minimal layout
    if (interviewCandidate) {
        return <div className="h-screen w-screen"><InterviewScreen candidateName={interviewCandidate.name} onEndInterview={handleEndInterview} /></div>;
    }

    return (
        <div className="flex h-screen bg-brand-dark/50">
            {/* Sidebar */}
            <aside className="w-64 bg-black/30 backdrop-blur-2xl flex flex-col p-4 border-r border-white/10">
                <div className="flex items-center gap-3 mb-10 px-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-brand-accent/20 to-brand-secondary/20 rounded-xl flex items-center justify-center border-2 border-white/10">
                        <SparklesIcon className="w-6 h-6 text-brand-accent" />
                    </div>
                    <h1 className="text-lg font-bold font-display">Smart Interview</h1>
                </div>

                <nav className="flex-1 space-y-2">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => { setView(item.id as DashboardView); setSelectedCandidateId(null); }}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-semibold ${
                                view === item.id && !selectedCandidateId
                                ? 'bg-brand-accent text-brand-dark'
                                : 'text-brand-text-secondary hover:bg-white/10 hover:text-brand-text-primary'
                            }`}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="mt-auto space-y-2">
                     <button
                        onClick={() => setThemeSelectorOpen(true)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-semibold text-brand-text-secondary hover:bg-white/10 hover:text-brand-text-primary"
                    >
                        <PaletteIcon className="w-5 h-5" />
                        Change Theme
                    </button>
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-semibold text-brand-text-secondary hover:bg-white/10 hover:text-brand-text-primary"
                    >
                        <LogOutIcon className="w-5 h-5" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
                {renderContent()}
            </main>
            
            <ThemeSelector isOpen={isThemeSelectorOpen} onClose={() => setThemeSelectorOpen(false)} />
        </div>
    );
};

export default AdminDashboard;