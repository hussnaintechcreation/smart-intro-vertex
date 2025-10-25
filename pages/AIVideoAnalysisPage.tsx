import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { GoogleGenAI } from '@google/genai';
// FIX: Corrected the import path for the icons module.
import { SparklesIcon, UploadCloudIcon, VideoIcon, BrainCircuitIcon, XIcon } from '../components/icons';

// Mock analysis structure
interface VideoAnalysis {
    summary: string;
    sentiment: 'Positive' | 'Neutral' | 'Negative';
    clarityScore: number;
    confidenceScore: number;
    keywords: string[];
    suggestedQuestions: string[];
}

const LoadingSpinner = () => (
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-accent-light"></div>
);

const AIVideoAnalysisPage: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalysis = async () => {
        if (!file) return;

        setIsLoading(true);
        setError(null);
        setAnalysis(null);

        try {
            // In a real app, you would upload the video and get a transcript.
            // Here, we simulate this process and use Gemini to generate analysis based on a mock prompt.
            await new Promise(resolve => setTimeout(resolve, 2500)); // Simulate upload/processing time

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

            const prompt = `
            Analyze the following mock interview transcript and generate a structured analysis.
            The candidate is being interviewed for a Senior Frontend Developer role.
            The uploaded video file is named "${file.name}".
            
            Mock Transcript:
            Interviewer: "Can you tell us about a challenging project you've worked on with React?"
            Candidate: "Certainly. I led the migration of a monolithic legacy system to a micro-frontend architecture using module federation. It involved complex state management synchronization across different React apps and improved our deployment pipeline efficiency by 40%."
            Interviewer: "How do you ensure code quality in your projects?"
            Candidate: "I'm a strong advocate for a multi-faceted approach: comprehensive unit and integration tests with Jest and Testing Library, static analysis with ESLint and Prettier, and regular peer code reviews. I also champion component-driven development with tools like Storybook."

            Provide the output in a JSON object with the following keys: summary, sentiment ('Positive', 'Neutral', or 'Negative'), clarityScore (0-100), confidenceScore (0-100), keywords (array of strings), and suggestedQuestions (array of strings for follow-up).
            `;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-pro',
                contents: prompt,
                config: {
                    responseMimeType: 'application/json'
                }
            });

            const parsedAnalysis = JSON.parse(response.text);
            setAnalysis(parsedAnalysis);
        } catch (err) {
            console.error("AI Analysis Error:", err);
            setError("Failed to analyze the video. The AI model might be unavailable or an error occurred.");
            // Provide mock data on error for demo purposes
             setAnalysis({
                summary: "The candidate confidently articulated their experience with modern frontend architectures and demonstrated a strong understanding of code quality best practices. They appear to be a very strong technical fit for a senior role.",
                sentiment: "Positive",
                clarityScore: 92,
                confidenceScore: 95,
                keywords: ["Micro-frontends", "State Management", "Testing", "Code Quality", "React"],
                suggestedQuestions: [
                    "Can you elaborate on the specific state management synchronization challenges you faced?",
                    "How did you measure the 40% improvement in deployment efficiency?",
                    "What is your experience with performance optimization in a micro-frontend setup?"
                ]
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setFile(acceptedFiles[0]);
            setAnalysis(null);
            setError(null);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'video/*': ['.mp4', '.mov', '.webm'] },
        maxFiles: 1,
    });
    
    const removeFile = () => {
        setFile(null);
        setAnalysis(null);
        setError(null);
    };

    return (
        <div className="space-y-6">
            <div className="bg-black/20 backdrop-blur-xl p-8 rounded-2xl shadow-lg border border-white/10">
                <div {...getRootProps()} className={`p-10 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${isDragActive ? 'border-brand-accent-light bg-brand-accent/10' : 'border-white/20 hover:border-brand-accent/50'}`}>
                    <input {...getInputProps()} />
                    <div className="flex flex-col items-center text-center">
                        <UploadCloudIcon className="w-12 h-12 text-brand-text-secondary mb-4"/>
                        {isDragActive ? (
                            <p className="text-lg font-semibold text-brand-accent-light">Drop the video here...</p>
                        ) : (
                            <>
                                <p className="text-lg font-semibold">Drag & drop a video file here, or click to select</p>
                                <p className="text-sm text-brand-text-secondary mt-1">MP4, MOV, or WEBM. Max 500MB.</p>
                            </>
                        )}
                    </div>
                </div>

                {file && (
                    <div className="mt-6 p-4 bg-black/30 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <VideoIcon className="w-6 h-6 text-brand-secondary-light"/>
                            <span className="font-semibold">{file.name}</span>
                            <span className="text-sm text-brand-text-secondary">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                        </div>
                         <button onClick={removeFile} className="p-1 rounded-full hover:bg-white/10">
                            <XIcon className="w-5 h-5 text-brand-text-secondary"/>
                        </button>
                    </div>
                )}
                
                <div className="mt-6 text-center">
                    <button
                        onClick={handleAnalysis}
                        disabled={!file || isLoading}
                        className="bg-brand-accent text-brand-dark px-8 py-3 rounded-lg font-bold font-display tracking-wider transition-all duration-300 hover:bg-brand-accent-light hover:shadow-glow-accent disabled:bg-gray-500 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center gap-3 mx-auto"
                    >
                        {isLoading ? <LoadingSpinner /> : <SparklesIcon className="w-5 h-5" />}
                        {isLoading ? 'Analyzing...' : 'Analyze with AI'}
                    </button>
                </div>
            </div>

            {error && (
                 <div className="p-4 bg-red-500/20 text-red-300 border border-red-500/30 rounded-lg">
                    <p className="font-semibold">Analysis Failed</p>
                    <p>{error}</p>
                </div>
            )}

            {analysis && (
                <div className="bg-black/20 backdrop-blur-xl p-8 rounded-2xl shadow-lg border border-white/10 animate-fade-in space-y-6">
                    <h3 className="text-xl font-bold font-display text-brand-text-primary flex items-center gap-3"><BrainCircuitIcon className="w-6 h-6 text-brand-accent-light" />AI Analysis Report</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                        <div className="bg-black/20 p-4 rounded-lg"><p className="text-sm text-brand-text-secondary">Overall Sentiment</p><p className={`text-lg font-bold ${analysis.sentiment === 'Positive' ? 'text-green-400' : 'text-yellow-400'}`}>{analysis.sentiment}</p></div>
                        <div className="bg-black/20 p-4 rounded-lg"><p className="text-sm text-brand-text-secondary">Clarity Score</p><p className="text-lg font-bold text-brand-accent-light">{analysis.clarityScore}/100</p></div>
                        <div className="bg-black/20 p-4 rounded-lg"><p className="text-sm text-brand-text-secondary">Confidence Score</p><p className="text-lg font-bold text-brand-secondary-light">{analysis.confidenceScore}/100</p></div>
                    </div>
                    
                    <div><h4 className="font-semibold text-brand-text-primary mb-2">Summary</h4><p className="text-brand-text-secondary">{analysis.summary}</p></div>
                    
                    <div><h4 className="font-semibold text-brand-text-primary mb-3">Detected Keywords</h4><div className="flex flex-wrap gap-2">{analysis.keywords.map(kw => <span key={kw} className="bg-brand-accent/20 text-brand-accent-light text-xs font-semibold px-3 py-1 rounded-full">{kw}</span>)}</div></div>

                    <div><h4 className="font-semibold text-brand-text-primary mb-2">Suggested Follow-up Questions</h4><ul className="list-disc list-inside space-y-2 text-brand-text-secondary">{analysis.suggestedQuestions.map(q => <li key={q}>{q}</li>)}</ul></div>
                </div>
            )}

        </div>
    );
};

export default AIVideoAnalysisPage;
