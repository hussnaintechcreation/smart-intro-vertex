import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

declare const THREE: any;

interface HolographicGridProps {
    previewContainerRef?: React.RefObject<HTMLDivElement>;
}

const HolographicGrid: React.FC<HolographicGridProps> = ({ previewContainerRef }) => {
    const localMountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const isPreview = !!previewContainerRef?.current;
        const mountNode = isPreview ? previewContainerRef.current : localMountRef.current;

        if (!mountNode || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x0a192f, 0.02);

        const camera = new THREE.PerspectiveCamera(75, mountNode.clientWidth / mountNode.clientHeight, 0.1, 1000);
        camera.position.set(0, 5, 20);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
        mountNode.appendChild(renderer.domElement);
        
        const size = isPreview ? 50 : 200;
        const divisions = isPreview ? 20 : 100;

        const gridHelper = new THREE.GridHelper(size, divisions, 0x007BFF, 0x4A00E0);
        gridHelper.material.opacity = 0.3;
        gridHelper.material.transparent = true;
        scene.add(gridHelper);
        
        const clock = new THREE.Clock();

        const animate = () => {
            requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();
            
            gridHelper.position.z = (elapsedTime * 5) % 4;
            if (isPreview) {
                camera.position.y = 2;
                camera.position.z = 5;
            }

            camera.lookAt(0,0,0);
            renderer.render(scene, camera);
        };

        animate();

        const handleResize = () => {
            if (mountNode) {
                camera.aspect = mountNode.clientWidth / mountNode.clientHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
            }
        };

        let resizeObserver: ResizeObserver;
        if (isPreview) {
            resizeObserver = new ResizeObserver(handleResize);
            resizeObserver.observe(mountNode);
        } else {
            window.addEventListener('resize', handleResize);
        }

        return () => {
            if (resizeObserver) resizeObserver.disconnect();
            else window.removeEventListener('resize', handleResize);
            mountNode.removeChild(renderer.domElement);
        };
    }, [previewContainerRef]);

    if (previewContainerRef) {
        return null;
    }

    const portalTarget = document.getElementById('three-bg');
    if (!portalTarget) return null;
    
    return ReactDOM.createPortal(<div ref={localMountRef} className="w-full h-full" />, portalTarget);
};

export default HolographicGrid;