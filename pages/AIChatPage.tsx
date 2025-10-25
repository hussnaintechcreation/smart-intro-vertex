import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
// FIX: Corrected the import path for the icons module.
import { SparklesIcon, SendIcon, UserIcon, BrainCircuitIcon } from '../components/icons';

interface Message {
    sender: 'user' | 'model';
    text: string;
}

const AIChatPage: React.FC = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [currentMessage, setCurrentMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const chatSession = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: 'You are a helpful AI assistant for an HR professional using the Smart Interview AI platform. Be concise, friendly, and focus on topics related to recruitment, interview preparation, and candidate evaluation.',
                },
            });
            setChat(chatSession);
            setMessages([{ sender: 'model', text: 'Hello! How can I assist you with your recruitment tasks today?' }]);
        } catch (error) {
            console.error("Failed to initialize AI Chat:", error);
            setMessages([{ sender: 'model', text: 'Sorry, I am having trouble connecting to the AI service. Please check your API key and network connection.' }]);
        }
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSendMessage = async () => {
        if (!currentMessage.trim() || isLoading || !chat) return;

        const userMessage: Message = { sender: 'user', text: currentMessage };
        setMessages(prev => [...prev, userMessage]);
        setCurrentMessage('');
        setIsLoading(true);

        try {
            const response = await chat.sendMessageStream({ message: userMessage.text });
            let modelResponse = '';
            setMessages(prev => [...prev, { sender: 'model', text: '' }]);

            for await (const chunk of response) {
                modelResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].text = modelResponse;
                    return newMessages;
                });
            }
        } catch (error) {
            console.error('Error sending message:', error);
            setMessages(prev => [...prev, { sender: 'model', text: 'I encountered an error. Please try again.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full max-w-4xl mx-auto bg-black/20 backdrop-blur-xl p-6 rounded-2xl shadow-lg border border-white/10">
            <header className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
                <SparklesIcon className="w-6 h-6 text-brand-accent-light" />
                <h2 className="text-xl font-bold font-display text-brand-text-primary">AI Chat Assistant</h2>
            </header>
            
            <main className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-4 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                        {msg.sender === 'model' && (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-accent to-brand-secondary flex items-center justify-center shrink-0">
                                <BrainCircuitIcon className="w-5 h-5 text-white" />
                            </div>
                        )}
                        <div className={`p-4 rounded-2xl max-w-lg ${msg.sender === 'user' ? 'bg-brand-accent text-brand-dark rounded-br-none' : 'bg-brand-card/50 text-brand-text-primary rounded-bl-none'}`}>
                            <p className="whitespace-pre-wrap">{msg.text}</p>
                        </div>
                        {msg.sender === 'user' && (
                             <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                                <UserIcon className="w-5 h-5 text-brand-text-secondary" />
                            </div>
                        )}
                    </div>
                ))}
                {isLoading && (
                    <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-accent to-brand-secondary flex items-center justify-center shrink-0">
                            <BrainCircuitIcon className="w-5 h-5 text-white animate-pulse" />
                        </div>
                        <div className="p-4 rounded-2xl max-w-lg bg-brand-card/50 text-brand-text-primary rounded-bl-none">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-white/50 rounded-full animate-pulse"></span>
                                <span className="w-2 h-2 bg-white/50 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></span>
                                <span className="w-2 h-2 bg-white/50 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </main>

            <footer className="mt-4 pt-4 border-t border-white/10">
                <div className="relative">
                    <input
                        type="text"
                        value={currentMessage}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Ask about creating interview templates, evaluating skills, or general HR questions..."
                        className="w-full bg-black/30 border border-white/10 rounded-lg pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-brand-accent"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSendMessage}
                        disabled={isLoading || !currentMessage.trim()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-brand-accent text-brand-dark transition-colors hover:bg-brand-accent-light disabled:bg-gray-500 disabled:cursor-not-allowed"
                        aria-label="Send message"
                    >
                        <SendIcon className="w-5 h-5" />
                    </button>
                </div>
            </footer>
        </div>
    );
};

export default AIChatPage;
