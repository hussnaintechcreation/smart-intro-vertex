import React from 'react';

export interface Theme {
    id: string;
    name: string;
}

export interface ThemeOption {
    id: string;
    name: string;
    component: React.FC<{ previewContainerRef?: React.RefObject<HTMLDivElement> }>;
    cssVariables: { [key: string]: string };
}

export interface ThemeContextType {
    themeId: string;
    setTheme: (id: string) => void;
    themes: ThemeOption[];
    ActiveBackground: React.FC<{ previewContainerRef?: React.RefObject<HTMLDivElement> }>;
    activeTheme: ThemeOption;
}