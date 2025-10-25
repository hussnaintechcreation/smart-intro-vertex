import { useState, useEffect, useRef, useCallback } from 'react';

// FIX: Add type definitions for Web Speech API to resolve TypeScript errors.
// These types are typically available when the "dom" lib is included in tsconfig.json.
interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    onstart: (() => void) | null;
    onend: (() => void) | null;
    onerror: ((event: any) => void) | null;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
}

interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly [index: number]: SpeechRecognitionAlternative;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
}


// Define types for better clarity
// FIX: Renamed local type to avoid conflict with Web Speech API's SpeechRecognitionResult.
interface SpeechRecognitionResultData {
    transcript: string;
    isFinal: boolean;
}

interface SpeechRecognitionOptions {
    onResult: (result: SpeechRecognitionResultData) => void;
}

interface SpeechRecognitionHook {
    isListening: boolean;
    startListening: () => void;
    stopListening: () => void;
    isSupported: boolean;
}

const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export const useSpeechRecognition = ({ onResult }: SpeechRecognitionOptions): SpeechRecognitionHook => {
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    const handleResult = useCallback((event: SpeechRecognitionEvent) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }
        
        if (finalTranscript) {
            onResult({ transcript: finalTranscript.trim(), isFinal: true });
        } else if (interimTranscript) {
            onResult({ transcript: interimTranscript, isFinal: false });
        }
    }, [onResult]);
    
    useEffect(() => {
        if (!SpeechRecognitionAPI) {
            return;
        }

        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onerror = (event) => console.error('Speech recognition error:', event.error);
        recognition.onresult = handleResult;
        
        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.onstart = null;
                recognitionRef.current.onend = null;
                recognitionRef.current.onerror = null;
                recognitionRef.current.onresult = null;
                recognitionRef.current.stop();
            }
        };
    }, [handleResult]);

    const startListening = useCallback(() => {
        if (recognitionRef.current && !isListening) {
             recognitionRef.current.start();
        }
    }, [isListening]);

    const stopListening = useCallback(() => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop();
        }
    }, [isListening]);
    
    return {
        isListening,
        startListening,
        stopListening,
        isSupported: !!SpeechRecognitionAPI
    };
};
