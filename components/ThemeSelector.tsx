import React from 'react';
import { useTheme } from '../hooks/useTheme';
// FIX: Corrected the import path for the icons module.
import { XIcon, CheckIcon } from './icons';
import ThemePreview from './ThemePreview';

interface ThemeSelectorProps {
    isOpen: boolean;
    onClose: () => void;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ isOpen, onClose }) => {
    const { themeId, setTheme, themes } = useTheme();

    if (!isOpen) return null;

    const handleThemeSelection = (id: string) => {
        setTheme(id);
    };

    return (
        <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
            onClick={onClose}
        >
            <div 
                className="bg-brand-card/80 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl w-full max-w-4xl p-8 m-4 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">
                    <XIcon className="w-6 h-6"/>
                </button>
                <h2 className="text-xl font-bold font-display text-brand-text-primary mb-6 text-center">Select a Visual Theme</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {themes.map(theme => (
                        <div key={theme.id} className="relative">
                            <button
                                onClick={() => handleThemeSelection(theme.id)}
                                className={`w-full p-4 rounded-lg border-2 transition-all duration-300 text-left ${
                                    themeId === theme.id ? 'border-brand-accent shadow-glow-accent' : 'border-white/10 hover:border-brand-accent/50'
                                }`}
                            >
                                <ThemePreview BackgroundComponent={theme.component as React.FC<{ previewContainerRef?: React.RefObject<HTMLDivElement> }> } />
                                <p className="font-semibold text-brand-text-primary">{theme.name}</p>
                            </button>
                            {themeId === theme.id && (
                                <div className="absolute top-2 right-2 w-6 h-6 bg-brand-accent rounded-full flex items-center justify-center text-brand-dark">
                                    <CheckIcon className="w-4 h-4" />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ThemeSelector;
