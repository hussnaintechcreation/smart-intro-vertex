import React, { useState, lazy, Suspense } from 'react';
import { ThemeProvider, useTheme } from './hooks/useTheme';
import { UserRole } from './types';

// Lazy load components for code-splitting
const MainPage = lazy(() => import('/pages/MainPage.tsx'));
const AuthPage = lazy(() => import('/pages/AuthPage.tsx'));
const AdminDashboard = lazy(() => import('/pages/AdminDashboard.tsx'));

// A themed loading component to show while lazy components are loading
const LoadingFallback: React.FC = () => (
    <div className="flex items-center justify-center h-screen w-screen absolute inset-0 z-50">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-brand-accent"></div>
    </div>
);

const AppContent: React.FC = () => {
    const [view, setView] = useState<'landing' | 'auth' | 'dashboard'>('landing');
    const [userRole, setUserRole] = useState<UserRole | null>(null);
    const { ActiveBackground } = useTheme();

    const handleGetStarted = () => setView('auth');
    const handleLogin = (role: UserRole) => {
        setUserRole(role);
        setView('dashboard');
    };
    const handleLogout = () => {
        setUserRole(null);
        setView('landing');
    };
    
    const renderView = () => {
        switch (view) {
            case 'auth':
                return <AuthPage onLogin={handleLogin} />;
            case 'dashboard':
                // Pass userRole to dashboard if needed for conditional rendering within the dashboard
                return <AdminDashboard onLogout={handleLogout} userRole={userRole} />;
            case 'landing':
            default:
                return <MainPage onGetStarted={handleGetStarted} />;
        }
    };

    return (
        <>
            <ActiveBackground />
            <Suspense fallback={<LoadingFallback />}>
                {renderView()}
            </Suspense>
        </>
    );
};

const App: React.FC = () => {
    return (
        <ThemeProvider>
            <AppContent />
        </ThemeProvider>
    );
}

export default App;