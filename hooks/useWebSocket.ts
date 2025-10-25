import { useState, useEffect, useRef, useCallback } from 'react';

interface WebSocketHook<T> {
    lastMessage: T | null;
    sendMessage: (data: any) => void;
    isConnected: boolean;
}

// A simple mock WebSocket for demonstration
class MockWebSocket {
    url: string;
    onopen: () => void = () => {};
    onmessage: (event: { data: string }) => void = () => {};
    onclose: () => void = () => {};
    onerror: (error: any) => void = () => {};
    
    private intervalId: number | null = null;
    private mockConversation = [
        // Turn 1: Interviewer
        { speaker: 'Interviewer', text: 'So, tell', isFinal: false },
        { speaker: 'Interviewer', text: 'So, tell me about your', isFinal: false },
        { speaker: 'Interviewer', text: 'So, tell me about your experience with React.', isFinal: true },
        // Turn 2: Candidate
        { speaker: 'Candidate', text: 'Certainly.', isFinal: false },
        { speaker: 'Candidate', text: 'Certainly. I have over', isFinal: false },
        { speaker: 'Candidate', text: 'Certainly. I have over five years of experience working with React and its ecosystem.', isFinal: true },
        // Turn 3: Interviewer
        { speaker: 'Interviewer', text: 'That\'s great.', isFinal: false },
        { speaker: 'Interviewer', text: 'That\'s great. Can you describe a challenging', isFinal: false },
        { speaker: 'Interviewer', text: 'That\'s great. Can you describe a challenging project you worked on?', isFinal: true },
        // Turn 4: Candidate
        { speaker: 'Candidate', text: 'One of the most', isFinal: false },
        { speaker: 'Candidate', text: 'One of the most challenging was migrating a legacy application to a modern micro-frontend architecture.', isFinal: true },
    ];
    private conversationIndex = 0;

    constructor(url: string) {
        this.url = url;
        console.log(`[MockWebSocket] Connecting to ${url}`);
        setTimeout(() => {
            this.onopen();
            this.startSendingMessages();
        }, 500);
    }

    send(data: any) {
        // In a real scenario, this would send data to the server.
        // For this mock, we can just log it.
        console.log('[MockWebSocket] Sent audio data chunk.');
    }

    close() {
        console.log('[MockWebSocket] Connection closed.');
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
        this.onclose();
    }
    
    private startSendingMessages() {
        this.intervalId = window.setInterval(() => {
            if (this.conversationIndex < this.mockConversation.length) {
                const message = {
                    ...this.mockConversation[this.conversationIndex],
                    timestamp: Date.now()
                };
                this.onmessage({ data: JSON.stringify(message) });
                this.conversationIndex++;
            } else {
                // Conversation over, stop sending.
                if (this.intervalId) clearInterval(this.intervalId);
            }
        }, 1200); // Send a message chunk every 1.2 seconds
    }
}


export const useWebSocket = <T,>(url: string, isRecording: boolean): WebSocketHook<T> => {
    const [lastMessage, setLastMessage] = useState<T | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const socketRef = useRef<WebSocket | MockWebSocket | null>(null);

    useEffect(() => {
        if (isRecording && url) {
            // Using MockWebSocket for this example. Replace with `new WebSocket(url)` for a real server.
            const socket = new MockWebSocket(url);
            socketRef.current = socket;

            socket.onopen = () => {
                console.log('WebSocket connection established');
                setIsConnected(true);
            };

            socket.onmessage = (event) => {
                try {
                    const parsedData = JSON.parse(event.data);
                    setLastMessage(parsedData);
                } catch (error) {
                    console.error('Failed to parse WebSocket message:', error);
                }
            };

            socket.onerror = (error) => {
                console.error('WebSocket error:', error);
            };

            socket.onclose = () => {
                console.log('WebSocket connection closed');
                setIsConnected(false);
                socketRef.current = null;
            };

            return () => {
                if (socketRef.current) {
                    socketRef.current.close();
                }
            };
        } else if (!isRecording && socketRef.current) {
            socketRef.current.close();
        }
    }, [url, isRecording]);

    const sendMessage = useCallback((data: any) => {
        if (socketRef.current && 'send' in socketRef.current) {
            socketRef.current.send(data);
        }
    }, []);

    return { lastMessage, sendMessage, isConnected };
};