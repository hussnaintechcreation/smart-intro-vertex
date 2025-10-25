import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { TranscriptSegment } from '../types';
import { useWebSocket } from '../hooks/useWebSocket';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import {
    MicIcon, MicOffIcon, VideoIcon, VideoOffIcon, PhoneOffIcon, BrainCircuitIcon, XIcon, UserIcon, SparklesIcon, SettingsIcon
} from '../components/icons';

interface InterviewScreenProps {
    candidateName: string;
    onEndInterview: () => void;
}

const AudioVisualizer: React.FC<{ stream: MediaStream | null }> = ({ stream }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!stream || !canvasRef.current) return;

        const audioContext = new AudioContext();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        const canvas = canvasRef.current;
        const canvasCtx = canvas.getContext('2d');
        
        let animationFrameId: number;

        const draw = () => {
            animationFrameId = requestAnimationFrame(draw);
            analyser.getByteFrequencyData(dataArray);

            if (canvasCtx) {
                canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
                const barWidth = (canvas.width / bufferLength) * 2.5;
                let barHeight;
                let x = 0;
                const brandAccent = getComputedStyle(document.documentElement).getPropertyValue('--theme-accent').trim();

                for (let i = 0; i < bufferLength; i++) {
                    barHeight = dataArray[i] / 2;
                    // FIX: Use modern HSL syntax with alpha: hsl(H S L / A) and normalize opacity
                    canvasCtx.fillStyle = `hsl(${brandAccent} / ${barHeight / 128})`;
                    canvasCtx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
                    x += barWidth + 1;
                }
            }
        };

        draw();

        return () => {
            cancelAnimationFrame(animationFrameId);
            audioContext.close();
        };
    }, [stream]);

    return <canvas ref={canvasRef} width="150" height="40" />;
};

interface InterviewSettings {
    textSize: 'text-xs' | 'text-sm' | 'text-base';
    showSpeakerLabels: boolean;
}

const SettingsModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    settings: InterviewSettings;
    onSettingsChange: (newSettings: InterviewSettings) => void;
}> = ({ isOpen, onClose, settings, onSettingsChange }) => {
    if (!isOpen) return null;

    const handleTextSizeChange = (size: InterviewSettings['textSize']) => {
        onSettingsChange({ ...settings, textSize: size });
    };

    const handleToggleSpeakerLabels = () => {
        onSettingsChange({ ...settings, showSpeakerLabels: !settings.showSpeakerLabels });
    };
    
    const textSizeOptions: { label: string; value: InterviewSettings['textSize'] }[] = [
        { label: 'Small', value: 'text-xs' },
        { label: 'Base', value: 'text-sm' },
        { label: 'Large', value: 'text-base' },
    ];

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-brand-card/80 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl w-full max-w-sm p-6 m-4 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">
                    <XIcon className="w-6 h-6"/>
                </button>
                <h2 className="text-xl font-bold font-display text-brand-text-primary mb-6">Transcript Settings</h2>
                
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-brand-text-secondary mb-3">Text Size</label>
                        <div className="flex items-center justify-between bg-black/20 p-1 rounded-lg">
                            {textSizeOptions.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => handleTextSizeChange(option.value)}
                                    className={`w-full px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
                                        settings.textSize === option.value
                                            ? 'bg-brand-accent text-brand-dark'
                                            : 'text-brand-text-primary hover:bg-white/10'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-brand-text-secondary mb-3">Speaker Labels</label>
                        <div
                            onClick={handleToggleSpeakerLabels}
                            className="flex items-center justify-between bg-black/20 p-2 rounded-lg cursor-pointer"
                        >
                            <span className="text-brand-text-primary font-semibold">
                                {settings.showSpeakerLabels ? 'Visible' : 'Hidden'}
                            </span>
                            <div className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${settings.showSpeakerLabels ? 'bg-brand-accent' : 'bg-white/20'}`}>
                                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${settings.showSpeakerLabels ? 'translate-x-6' : ''}`}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


const InterviewScreen: React.FC<InterviewScreenProps> = ({ candidateName, onEndInterview }) => {
    const [isCameraOn, setIsCameraOn] = useState(true);
    const [transcript, setTranscript] = useState<TranscriptSegment[]>([]);
    const transcriptEndRef = useRef<HTMLDivElement>(null);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [settings, setSettings] = useState<InterviewSettings>({
        textSize: 'text-sm',
        showSpeakerLabels: true,
    });
    const [aiTip, setAiTip] = useState<string | null>('Try to provide a specific example when answering behavioral questions.');
    const [isTipLoading, setIsTipLoading] = useState(false);
    
    const candidateVideoRef = useRef<HTMLVideoElement>(null);
    const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);

    const { lastMessage } = useWebSocket<TranscriptSegment>('wss://mock.socket.server/interview', true);

    const handleSpeechResult = useCallback(({ transcript: text, isFinal }: { transcript: string; isFinal: boolean; }) => {
        setTranscript(currentTranscript => {
            const last = currentTranscript[currentTranscript.length - 1];
            if (last && last.speaker === 'Candidate' && !last.isFinal) {
                const updated = { ...last, text, isFinal };
                return [...currentTranscript.slice(0, -1), updated];
            } else {
                const newEntry: TranscriptSegment = {
                    speaker: 'Candidate',
                    text,
                    isFinal,
                    timestamp: Date.now()
                };
                return [...currentTranscript, newEntry];
            }
        });
    }, []);

    const { isListening, startListening, stopListening, isSupported } = useSpeechRecognition({ onResult: handleSpeechResult });
    const isMicOn = isListening;

    const generateAiTip = useCallback(async (currentTranscript: TranscriptSegment[]) => {
        if (isTipLoading) return;

        setIsTipLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const context = currentTranscript.slice(-4).map(t => `${t.speaker}: ${t.text}`).join('\n');
            
            const prompt = `
            You are an expert interview coach observing a live interview for a tech role.
            The candidate's name is ${candidateName}.
            Based on the following recent excerpt from the interview transcript, provide one concise, actionable tip FOR THE INTERVIEWER.
            The tip should help them dig deeper, clarify a point, or assess a skill more effectively.
            The tip must be a single sentence and ideally under 15 words. Do not add any preamble like "Here's a tip:".

            Transcript Excerpt:
            ${context}

            Your Tip:`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            setAiTip(response.text);

        } catch (error) {
            console.error("Failed to generate AI tip:", error);
        } finally {
            setIsTipLoading(false);
        }
    }, [candidateName, isTipLoading]);

    useEffect(() => {
        const lastSegment = transcript.length > 0 ? transcript[transcript.length - 1] : null;
        if (lastSegment && lastSegment.isFinal && lastSegment.speaker === 'Candidate') {
            generateAiTip(transcript);
        }
    }, [transcript, generateAiTip]);


    useEffect(() => {
        async function setupMedia() {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setMediaStream(stream);
                if (candidateVideoRef.current) {
                    candidateVideoRef.current.srcObject = stream;
                }
                if (isSupported) {
                    startListening();
                }
            } catch (err) {
                 console.error("Error accessing media devices.", err);
                setIsCameraOn(false);
            }
        }
        setupMedia();
        
        return () => {
            stopListening();
            mediaStream?.getTracks().forEach(track => track.stop());
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isSupported]);

    useEffect(() => {
        if (lastMessage && lastMessage.speaker === 'Interviewer') {
            setTranscript(prev => {
                const newTranscript = [...prev];
                if (lastMessage.isFinal) {
                    if (newTranscript.length > 0 && !newTranscript[newTranscript.length - 1].isFinal) {
                        newTranscript[newTranscript.length - 1] = lastMessage;
                    } else {
                        newTranscript.push(lastMessage);
                    }
                } else {
                    if (newTranscript.length > 0 && !newTranscript[newTranscript.length - 1].isFinal && newTranscript[newTranscript.length-1].speaker === lastMessage.speaker) {
                         newTranscript[newTranscript.length - 1] = lastMessage;
                    } else {
                        newTranscript.push(lastMessage);
                    }
                }
                return newTranscript;
            });
        }
    }, [lastMessage]);

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [transcript]);
    
    const handleToggleMic = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    const handleToggleCamera = () => {
        const newCameraState = !isCameraOn;
        mediaStream?.getVideoTracks().forEach(track => track.enabled = newCameraState);
        setIsCameraOn(newCameraState);
    };


    return (
        <div className="flex h-screen w-screen bg-brand-dark text-brand-text-primary overflow-hidden">
            {/* Main Content: Video Feeds */}
            <main className="flex-1 flex flex-col p-4 gap-4">
                <div className="flex-1 rounded-2xl bg-black/50 relative overflow-hidden flex items-center justify-center border border-white/10">
                    <div className="absolute top-4 left-4 bg-black/30 backdrop-blur-md px-3 py-1 rounded-lg text-sm font-semibold">Interviewer (AI)</div>
                    <BrainCircuitIcon className="w-48 h-48 text-brand-accent/30" />
                </div>
                 <div className="h-1/3 rounded-2xl bg-black/50 relative overflow-hidden flex items-center justify-center border border-white/10">
                    {isCameraOn && mediaStream ? (
                        <video ref={candidateVideoRef} autoPlay muted className="w-full h-full object-cover transform -scale-x-100"></video>
                    ) : (
                         <div className="flex flex-col items-center gap-2 text-brand-text-secondary">
                            <UserIcon className="w-16 h-16"/>
                            <p>Camera is off</p>
                        </div>
                    )}
                    <div className="absolute top-4 left-4 bg-black/30 backdrop-blur-md px-3 py-1 rounded-lg text-sm font-semibold">{candidateName} (You)</div>
                    <div className="absolute bottom-4 left-4">
                         {isMicOn ? <AudioVisualizer stream={mediaStream} /> : <p className="text-red-400 text-xs font-bold">MUTED</p>}
                    </div>
                </div>
            </main>

            {/* Right Sidebar: Transcript & Analysis */}
            <aside className="w-96 bg-black/20 backdrop-blur-xl border-l border-white/10 flex flex-col">
                <div className="h-20 flex items-center justify-between px-6 border-b border-white/10">
                    <h2 className="text-xl font-bold font-display">Live Transcript</h2>
                    <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
                </div>
                <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar">
                    {transcript.map((item, index) => (
                        <div key={index} className={`flex flex-col ${item.speaker === 'Candidate' ? 'items-end' : 'items-start'}`}>
                            {settings.showSpeakerLabels && <p className="text-xs text-brand-text-secondary mb-1">{item.speaker}</p>}
                            <div className={`p-3 rounded-xl max-w-xs ${item.speaker === 'Candidate' ? 'bg-brand-accent text-brand-dark rounded-br-none' : 'bg-brand-card/50 rounded-bl-none'}`}>
                                <p className={`${settings.textSize} ${!item.isFinal ? 'opacity-70' : ''}`}>{item.text}</p>
                            </div>
                        </div>
                    ))}
                     <div ref={transcriptEndRef} />
                </div>
                 <div className="p-6 border-t border-white/10">
                    {(aiTip || isTipLoading) && (
                        <div className="bg-brand-accent/10 p-4 rounded-lg border border-brand-accent/20 relative animate-fade-in">
                            <div className="flex items-start justify-between">
                                <h3 className="font-bold flex items-center gap-2 text-brand-accent-light mb-2">
                                    <SparklesIcon className="w-5 h-5"/>AI Tip
                                </h3>
                                {!isTipLoading && (
                                    <button onClick={() => setAiTip(null)} className="p-1 -mt-1 -mr-1 text-brand-text-secondary/50 hover:text-white transition-colors">
                                        <XIcon className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            {isTipLoading ? (
                                <div className="flex items-center gap-2 text-sm text-brand-text-secondary mt-2">
                                    <div className="w-4 h-4 border-2 border-brand-accent-light border-t-transparent rounded-full animate-spin"></div>
                                    <span>Generating new tip...</span>
                                </div>
                            ) : (
                                <p className="text-sm text-brand-text-secondary">{aiTip}</p>
                            )}
                        </div>
                    )}
                </div>
            </aside>
            
            {/* Bottom Controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4 bg-black/30 backdrop-blur-lg border border-white/10 px-8 py-3 rounded-full shadow-2xl">
                <button onClick={() => setIsSettingsOpen(true)} className="p-3 rounded-full bg-white/20 hover:bg-white/30 transition-colors">
                    <SettingsIcon className="w-6 h-6"/>
                </button>
                <div className="w-px h-8 bg-white/20"></div>
                <div className="relative group">
                    <button 
                        onClick={handleToggleMic} 
                        disabled={!isSupported}
                        className={`p-3 rounded-full transition-colors disabled:cursor-not-allowed disabled:bg-gray-600 ${isMicOn ? 'bg-white/20 hover:bg-white/30 mic-listening' : 'bg-red-600 hover:bg-red-700 text-white'}`}
                    >
                        {isMicOn ? <MicIcon className="w-6 h-6"/> : <MicOffIcon className="w-6 h-6"/>}
                    </button>
                    {!isSupported && 
                        <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                            Voice input not supported on this browser
                        </span>
                    }
                </div>
                 <button onClick={handleToggleCamera} className={`p-3 rounded-full transition-colors ${isCameraOn ? 'bg-white/20 hover:bg-white/30' : 'bg-red-600 hover:bg-red-700 text-white'}`}>
                    {isCameraOn ? <VideoIcon className="w-6 h-6"/> : <VideoOffIcon className="w-6 h-6"/>}
                </button>
                <div className="w-px h-8 bg-white/20 mx-2"></div>
                <button onClick={onEndInterview} className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors">
                    <PhoneOffIcon className="w-6 h-6"/>
                </button>
            </div>
            
            <SettingsModal 
                isOpen={isSettingsOpen} 
                onClose={() => setIsSettingsOpen(false)} 
                settings={settings}
                onSettingsChange={setSettings}
            />
        </div>
    );
};

export default InterviewScreen;