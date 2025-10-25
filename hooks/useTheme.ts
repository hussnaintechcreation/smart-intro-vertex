import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';
import { ThemeOption, ThemeContextType } from '../themes/types';
import { themes } from '../themes/theme.config';

// Define a default context value to ensure the type is always ThemeContextType
// Assuming 'themes' array is never empty and 'themes[0]' is always a valid ThemeOption.
const defaultThemeOption: ThemeOption = themes[0];
const defaultThemeContextValue: ThemeContextType = {
    themeId: defaultThemeOption.id,
    setTheme: (id: string) => { console.warn("setTheme called outside of ThemeProvider, id:", id); }, // Mock setter
    themes: themes,
    ActiveBackground: defaultThemeOption.component,
    activeTheme: defaultThemeOption,
};

const ThemeContext = createContext<ThemeContextType>(defaultThemeContextValue);

// FIX: Explicitly define props interface for ThemeProvider and use React.FC
interface ThemeProviderProps {
    children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
    const [themeId, setThemeId] = useState<string>(() => {
        const storedThemeId = localStorage.getItem('themeId');
        // Ensure that storedThemeId refers to a valid theme, otherwise fallback to the first theme.
        const defaultTheme = themes[0];
        if (storedThemeId && themes.some(t => t.id === storedThemeId)) {
            return storedThemeId;
        }
        return defaultTheme.id;
    });

    const activeTheme = useMemo<ThemeOption>(() => {
        return themes.find(t => t.id === themeId) || themes[0];
    }, [themeId]);
    
    const ActiveBackground = useMemo(() => activeTheme.component, [activeTheme]);

    useEffect(() => {
        const root = window.document.documentElement;
        
        // Apply CSS variables directly for efficient theme switching.
        // Class names are no longer used to avoid unnecessary DOM manipulation on the root element.
        // FIX: Cast 'value' to 'string' to resolve potential 'unknown' type inference from Object.entries
        for (const [key, value] of Object.entries(activeTheme.cssVariables)) {
            root.style.setProperty(`--${key}`, value as string);
        }

        localStorage.setItem('themeId', activeTheme.id);

    }, [activeTheme]);
    
    const setTheme = (id: string) => {
        setThemeId(id);
    };

    return React.createElement(ThemeContext.Provider, { value: { themeId, setTheme, themes, ActiveBackground, activeTheme } }, children);
};

export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    // The check for `undefined` is now technically redundant if createContext is initialized
    // with a non-undefined value, but can be kept as a safeguard or removed if preferred.
    if (context === undefined) { 
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};