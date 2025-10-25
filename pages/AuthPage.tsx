import React, { useState } from 'react';
import { AuthView, UserRole } from '../types';
import { UserIcon, LockKeyholeIcon, MailIcon, EyeIcon, EyeOffIcon, BriefcaseBusinessIcon } from '../components/icons';
import { formatCNIC, validateCNIC } from '../utils/cnic'; // Although not directly used on AuthPage, keeping for future integration.

interface AuthPageProps {
    onLogin: (role: UserRole) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
    const [currentAuthView, setCurrentAuthView] = useState<AuthView>(AuthView.LOGIN);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [cnic, setCnic] = useState(''); // Only for potential future signup fields
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const validatePassword = (password: string) => password.length >= 6; // Simple validation

    const handleSubmitLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!validateEmail(email)) {
            setError('Please enter a valid email address.');
            return;
        }
        if (!validatePassword(password)) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setIsLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsLoading(false);

        // Mock login logic
        if (email === 'admin@example.com' && password === 'password') {
            onLogin(UserRole.ADMIN);
        } else if (email === 'candidate@example.com' && password === 'password') {
            onLogin(UserRole.CANDIDATE);
        } else {
            setError('Invalid email or password.');
        }
    };

    const handleSubmitSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!validateEmail(email)) {
            setError('Please enter a valid email address.');
            return;
        }
        if (!validatePassword(password)) {
            setError('Password must be at least 6 characters long.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setIsLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsLoading(false);

        // Mock signup logic
        // In a real app, you'd send data to backend.
        // For now, just switch to login on success.
        console.log('Mock Signup:', { email, password });
        setError('Signup successful! Please log in.'); // Use error state for success message for now
        setCurrentAuthView(AuthView.LOGIN);
    };

    const renderForm = () => {
        switch (currentAuthView) {
            case AuthView.LOGIN:
                return (
                    <form onSubmit={handleSubmitLogin} className="space-y-6 animate-fade-in">
                        <div>
                            <label htmlFor="email-login" className="sr-only">Email</label>
                            <div className="relative">
                                <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
                                <input
                                    id="email-login"
                                    type="email"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-brand-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-brand-text-secondary"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                        <div>
                            <label htmlFor="password-login" className="sr-only">Password</label>
                            <div className="relative">
                                <LockKeyholeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
                                <input
                                    id="password-login"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg pl-10 pr-10 py-3 text-brand-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-brand-text-secondary"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-text-secondary hover:text-brand-accent-light transition-colors"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    disabled={isLoading}
                                >
                                    {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>
                        {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-brand-accent-light to-brand-secondary text-brand-dark py-3 rounded-lg text-lg font-bold font-display tracking-wider transition-all duration-300 hover:opacity-90 hover:shadow-glow-accent flex items-center justify-center gap-2"
                            disabled={isLoading}
                        >
                            {isLoading && <span className="animate-spin h-5 w-5 border-2 border-current border-r-transparent rounded-full"></span>}
                            {isLoading ? 'Logging In...' : 'Login'}
                        </button>
                        <div className="flex justify-between text-sm mt-4">
                            <button
                                type="button"
                                onClick={() => setCurrentAuthView(AuthView.FORGOT_PASSWORD)}
                                className="text-brand-text-secondary hover:text-brand-accent-light transition-colors"
                                disabled={isLoading}
                            >
                                Forgot Password?
                            </button>
                            <button
                                type="button"
                                onClick={() => { setCurrentAuthView(AuthView.SIGNUP); setError(null); }}
                                className="text-brand-accent-light hover:underline transition-colors"
                                disabled={isLoading}
                            >
                                Don't have an account? Sign Up
                            </button>
                        </div>
                    </form>
                );
            case AuthView.SIGNUP:
                return (
                    <form onSubmit={handleSubmitSignup} className="space-y-6 animate-fade-in">
                        <div>
                            <label htmlFor="email-signup" className="sr-only">Email</label>
                            <div className="relative">
                                <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
                                <input
                                    id="email-signup"
                                    type="email"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-brand-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-brand-text-secondary"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                        <div>
                            <label htmlFor="password-signup" className="sr-only">Password</label>
                            <div className="relative">
                                <LockKeyholeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
                                <input
                                    id="password-signup"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Create Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg pl-10 pr-10 py-3 text-brand-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-brand-text-secondary"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-text-secondary hover:text-brand-accent-light transition-colors"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    disabled={isLoading}
                                >
                                    {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="confirm-password-signup" className="sr-only">Confirm Password</label>
                            <div className="relative">
                                <LockKeyholeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
                                <input
                                    id="confirm-password-signup"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    placeholder="Confirm Password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg pl-10 pr-10 py-3 text-brand-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-brand-text-secondary"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-text-secondary hover:text-brand-accent-light transition-colors"
                                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                    disabled={isLoading}
                                >
                                    {showConfirmPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>
                         {/* CNIC input for future */}
                        {/* <div>
                            <label htmlFor="cnic-signup" className="sr-only">CNIC</label>
                            <div className="relative">
                                <BriefcaseBusinessIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
                                <input
                                    id="cnic-signup"
                                    type="text"
                                    placeholder="CNIC (e.g., 12345-1234567-1)"
                                    value={formatCNIC(cnic)}
                                    onChange={(e) => setCnic(e.target.value)}
                                    maxLength={15} // 5-7-1 + 2 dashes
                                    className="w-full bg-black/30 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-brand-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-brand-text-secondary"
                                    disabled={isLoading}
                                />
                            </div>
                        </div> */}
                        {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-brand-accent to-brand-accent-light text-brand-dark py-3 rounded-lg text-lg font-bold font-display tracking-wider transition-all duration-300 hover:opacity-90 hover:shadow-glow-accent flex items-center justify-center gap-2"
                            disabled={isLoading}
                        >
                            {isLoading && <span className="animate-spin h-5 w-5 border-2 border-current border-r-transparent rounded-full"></span>}
                            {isLoading ? 'Signing Up...' : 'Sign Up'}
                        </button>
                        <div className="text-sm text-center mt-4">
                            <button
                                type="button"
                                onClick={() => { setCurrentAuthView(AuthView.LOGIN); setError(null); }}
                                className="text-brand-accent-light hover:underline transition-colors"
                                disabled={isLoading}
                            >
                                Already have an account? Log In
                            </button>
                        </div>
                    </form>
                );
            case AuthView.FORGOT_PASSWORD:
                return (
                    <div className="space-y-6 animate-fade-in text-center">
                        <h2 className="text-2xl font-bold font-display text-brand-text-primary">Forgot Password?</h2>
                        <p className="text-brand-text-secondary">Enter your email and we'll send you a reset link.</p>
                        <div>
                            <label htmlFor="email-forgot" className="sr-only">Email</label>
                            <div className="relative">
                                <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
                                <input
                                    id="email-forgot"
                                    type="email"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-brand-text-primary focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder-brand-text-secondary"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>
                        {error && <p className="text-red-400 text-sm">{error}</p>}
                        <button
                            type="submit"
                            className="w-full bg-brand-accent text-brand-dark py-3 rounded-lg text-lg font-bold font-display tracking-wider transition-all duration-300 hover:bg-brand-accent-light hover:shadow-glow-accent flex items-center justify-center gap-2"
                            disabled={isLoading}
                            onClick={() => {
                                setIsLoading(true);
                                setTimeout(() => {
                                    setIsLoading(false);
                                    setError('If an account exists for that email, a reset link has been sent!');
                                    setEmail('');
                                }, 1500);
                            }}
                        >
                            {isLoading && <span className="animate-spin h-5 w-5 border-2 border-current border-r-transparent rounded-full"></span>}
                            {isLoading ? 'Sending Link...' : 'Send Reset Link'}
                        </button>
                        <button
                            type="button"
                            onClick={() => { setCurrentAuthView(AuthView.LOGIN); setError(null); }}
                            className="text-brand-accent-light hover:underline transition-colors mt-4"
                            disabled={isLoading}
                        >
                            Back to Login
                        </button>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8 w-full max-w-md relative z-10">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-brand-accent-light to-brand-secondary tracking-wide uppercase">
                        {currentAuthView === AuthView.LOGIN && 'Login'}
                        {currentAuthView === AuthView.SIGNUP && 'Sign Up'}
                        {currentAuthView === AuthView.FORGOT_PASSWORD && 'Reset Password'}
                    </h1>
                    <p className="text-brand-text-secondary mt-2">
                        {currentAuthView === AuthView.LOGIN && 'Access your HTC Smart Interview AI account.'}
                        {currentAuthView === AuthView.SIGNUP && 'Create your account to get started.'}
                        {currentAuthView === AuthView.FORGOT_PASSWORD && 'Recover your account.'}
                    </p>
                </div>
                {renderForm()}
            </div>
        </div>
    );
};

export default AuthPage;