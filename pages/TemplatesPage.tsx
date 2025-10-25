import React, { useState } from 'react';
// FIX: Corrected the import path for the icons module.
import { SparklesIcon, XIcon, BrainCircuitIcon } from '../components/icons';

const mockTemplates = [
    { id: 't1', name: 'Senior Frontend Engineer (React)', questions: 12, createdBy: 'Admin' },
    { id: 't2', name: 'UX/UI Designer', questions: 8, createdBy: 'Admin' },
    { id: 't3', name: 'DevOps Specialist (AWS)', questions: 15, createdBy: 'Admin' },
    { id: 't4', name: 'Product Manager', questions: 10, createdBy: 'Admin' },
];

// --- AI Question Generation Modal --- //

const LoadingSpinner = () => (
    <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent-light"></div>
    </div>
);


const GenerateQuestionsModal: React.FC<{ isOpen: boolean, onClose: () => void, onSaveTemplate: (name: string, questions: string[]) => void }> = ({ isOpen, onClose, onSaveTemplate }) => {
    const [jobRole, setJobRole] = useState('');
    const [keywords, setKeywords] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [generatedQuestions, setGeneratedQuestions] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isCopied, setIsCopied] = useState(false);

    const handleGenerate = async () => {
        if (!jobRole) {
            setError('Please enter a job role to generate questions.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedQuestions([]);

        // Mock AI call
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Mock logic
        const roleLower = jobRole.toLowerCase();
        let questions: string[] = [];
        if (roleLower.includes('frontend') || keywords.toLowerCase().includes('react')) {
            questions = [
                "Describe the difference between a controlled and uncontrolled component in React.",
                "How do you handle state management in a large-scale React application?",
                "What are React Hooks and which ones have you used most frequently?",
                "Explain the concept of the Virtual DOM.",
                "How would you optimize the performance of a React application?",
            ];
        } else if (roleLower.includes('backend') || keywords.toLowerCase().includes('node')) {
             questions = [
                "Explain the event loop in Node.js.",
                "What is the difference between `require` and `import` in Node.js?",
                "How do you handle errors in an asynchronous Node.js application?",
                "Describe a scenario where you would use middleware in Express.js.",
                "What are streams in Node.js and why are they useful?",
            ];
        } else {
             questions = [
                `Tell me about a challenging project you worked on related to ${jobRole}.`,
                `How do you stay updated with the latest trends in ${jobRole}?`,
                `Describe your experience with the following technologies: ${keywords}.`,
                `How would you approach a task you've never done before?`,
                `What are your long-term career goals as a ${jobRole}?`,
            ];
        }
        
        setGeneratedQuestions(questions);
        setIsLoading(false);
    };

    const handleCopyToClipboard = () => {
        navigator.clipboard.writeText(generatedQuestions.join('\n'));
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleSave = () => {
        onSaveTemplate(`${jobRole} - AI Generated`, generatedQuestions);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-brand-card/80 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl p-8 m-4 relative flex flex-col max-h-[90vh]">
                <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">
                    <XIcon className="w-6 h-6"/>
                </button>
                <div className="flex items-center gap-3 mb-6 text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-brand-accent-light to-brand-secondary">
                    <SparklesIcon className="w-6 h-6 text-brand-accent-light"/>
                    Generate Interview Questions with AI
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input
                        type="text"
                        placeholder="Job Role (e.g., Senior Frontend)"
                        value={jobRole}
                        onChange={(e) => setJobRole(e.target.value)}
                        className="bg-black/20 border border-white/10 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-brand-accent"
                    />
                    <input
                        type="text"
                        placeholder="Keywords (e.g., React, AWS)"
                        value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        className="bg-black/20 border border-white/10 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-brand-accent"
                    />
                </div>
                <button
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="w-full bg-brand-accent text-brand-dark py-2 mb-4 rounded-lg font-bold font-display tracking-wider transition-all duration-300 hover:bg-brand-accent-light hover:shadow-glow-accent disabled:bg-gray-500 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    <BrainCircuitIcon className="w-5 h-5"/>
                    {isLoading ? 'Generating...' : 'Generate Questions'}
                </button>

                {error && <p className="text-red-400 text-sm text-center mb-4">{error}</p>}
                
                <div className="flex-grow bg-black/20 rounded-lg p-4 overflow-y-auto min-h-[200px] border border-white/10">
                    {isLoading ? <LoadingSpinner /> : (
                        generatedQuestions.length > 0 ? (
                            <ul className="space-y-3 text-brand-text-secondary">
                                {generatedQuestions.map((q, i) => (
                                    <li key={i} className="border-b border-white/10 pb-2">
                                        {i + 1}. {q}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center text-brand-text-secondary/70 flex flex-col items-center justify-center h-full">
                                <p>Generated questions will appear here.</p>
                                <p className="text-sm">Enter a role and keywords to begin.</p>
                            </div>
                        )
                    )}
                </div>

                {generatedQuestions.length > 0 && !isLoading && (
                    <div className="flex justify-end gap-4 mt-6">
                         <button
                            onClick={handleCopyToClipboard}
                            className="bg-white/10 text-brand-text-primary px-4 py-2 rounded-lg font-bold font-display tracking-wider transition-colors hover:bg-white/20"
                        >
                            {isCopied ? 'Copied!' : 'Copy Questions'}
                        </button>
                        <button
                            onClick={handleSave}
                            className="bg-brand-accent-dark text-white px-4 py-2 rounded-lg font-bold font-display tracking-wider transition-colors hover:bg-brand-accent hover:text-brand-dark"
                        >
                            Save as New Template
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};


const TemplatesPage: React.FC = () => {
    const [templates, setTemplates] = useState(mockTemplates);
    const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);

    const handleSaveTemplate = (name: string, questions: string[]) => {
        const newTemplate = {
            id: `t${templates.length + 1}`,
            name,
            questions: questions.length,
            createdBy: 'AI Assistant',
        };
        setTemplates(prev => [newTemplate, ...prev]);
    };

    return (
        <>
            <div className="space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <p className="text-brand-text-secondary">Manage and create reusable sets of interview questions.</p>
                    <div className="flex items-center gap-4">
                        <button
                             onClick={() => setIsGenerateModalOpen(true)}
                            className="bg-transparent border-2 border-brand-accent text-brand-accent px-4 py-2 rounded-lg font-bold font-display tracking-wider transition-all duration-300 hover:bg-brand-accent hover:text-brand-dark text-sm flex items-center gap-2"
                        >
                            <SparklesIcon className="w-4 h-4" />
                            Generate Questions
                        </button>
                        <button className="bg-brand-accent text-brand-dark px-4 py-2 rounded-lg font-bold font-display tracking-wider transition-all duration-300 hover:bg-brand-accent-light hover:shadow-glow-accent text-sm">
                            Create New Template
                        </button>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {templates.map((template) => (
                        <div key={template.id} className="bg-black/20 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-white/10 hover:border-brand-secondary/50 transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-brand-text-primary">{template.name}</h3>
                                <p className="text-sm text-brand-text-secondary mt-2">{template.questions} Questions</p>
                            </div>
                            <div className="mt-6 flex items-center justify-between">
                                 <p className="text-xs text-brand-text-secondary">Created by: {template.createdBy}</p>
                                <button className="text-sm font-semibold text-brand-accent hover:underline">
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <GenerateQuestionsModal
                isOpen={isGenerateModalOpen}
                onClose={() => setIsGenerateModalOpen(false)}
                onSaveTemplate={handleSaveTemplate}
            />
        </>
    );
};

export default TemplatesPage;
