import React, { useRef, memo } from 'react';

interface ThemePreviewProps {
    BackgroundComponent: React.FC<{ previewContainerRef?: React.RefObject<HTMLDivElement> }>;
}

const ThemePreview: React.FC<ThemePreviewProps> = ({ BackgroundComponent }) => {
    const previewRef = useRef<HTMLDivElement>(null);

    return (
        <div ref={previewRef} className="w-full h-24 rounded-md mb-3 overflow-hidden relative isolate bg-brand-dark">
            <BackgroundComponent previewContainerRef={previewRef} />
        </div>
    );
};

export default memo(ThemePreview);