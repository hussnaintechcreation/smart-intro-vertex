import React from 'react';

interface MainPageProps {
    onGetStarted: () => void;
}

const MainPage: React.FC<MainPageProps> = ({ onGetStarted }) => {
    return (
        <div className="w-screen h-screen overflow-hidden">
            <div className="relative z-10 flex flex-col items-center justify-center h-full text-center p-4">
                 <header className="text-center mb-12 animate-fade-in" style={{ animation: 'fadeIn 1s ease-out forwards' }}>
                     <div className="w-24 h-24 bg-gradient-to-br from-brand-accent/20 to-brand-secondary/20 rounded-3xl mx-auto mb-6 flex items-center justify-center border-2 border-white/10 shadow-2xl">
                        <svg className="w-16 h-16 text-brand-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                           <path d="M9 8.25H7.5a2.25 2.25 0 0 0-2.25 2.25V13.5A2.25 2.25 0 0 0 7.5 15.75H9" />
                           <path d="M15 8.25h1.5a2.25 2.25 0 0 1 2.25 2.25V13.5a2.25 2.25 0 0 1-2.25 1.5H15" />
                           <path d="M12 7.5v9" />
                           <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                        </svg>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-white to-brand-accent-light tracking-wide uppercase">
                        Smart Interview AI
                    </h1>
                    <p className="text-brand-text-secondary mt-4 text-lg md:text-xl">
                        Powered by HUSSNAIN TECH VERTEX PVT LTD.
                    </p>
                </header>
                
                <main className="animate-fade-in" style={{ animation: 'fadeIn 1s ease-out 0.3s forwards', opacity: 0 }}>
                    <p className="max-w-2xl mx-auto text-brand-text-primary/90 text-lg">
                        Welcome to the future of hiring. Our AI-powered platform provides intelligent analysis, real-time transcription, and a premium user experience to streamline your interview process.
                    </p>
                    <div className="mt-12">
                         <button onClick={onGetStarted} className="bg-brand-accent text-brand-dark py-3 px-8 rounded-lg text-lg font-bold font-display tracking-wider transition-all duration-300 hover:bg-brand-accent-light hover:shadow-glow-accent animate-glow">
                           Get Started
                        </button>
                    </div>
                </main>

                 <footer className="absolute bottom-4 text-xs text-brand-text-secondary/50">
                    &copy; {new Date().getFullYear()} HUSSNAIN TECH VERTEX PVT LTD. All rights reserved.
                </footer>
            </div>
        </div>
    );
};

export default MainPage;