import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

declare const THREE: any;

interface WarpDriveProps {
    previewContainerRef?: React.RefObject<HTMLDivElement>;
}

const WarpDrive: React.FC<WarpDriveProps> = ({ previewContainerRef }) => {
    const localMountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const isPreview = !!previewContainerRef?.current;
        const mountNode = isPreview ? previewContainerRef.current : localMountRef.current;
        
        if (!mountNode || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(90, mountNode.clientWidth / mountNode.clientHeight, 0.1, 1000);
        camera.position.z = 0;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
        mountNode.appendChild(renderer.domElement);

        const starsCount = isPreview ? 1000 : 5000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(starsCount * 3);
        const colors = new Float32Array(starsCount * 3);

        const color1 = new THREE.Color(0x8A2BE2); // Purple
        const color2 = new THREE.Color(0xFF69B4); // Pink

        for (let i = 0; i < starsCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 2] = Math.random() * -500;
            
            const mixedColor = color1.clone().lerp(color2, Math.random());
            mixedColor.toArray(colors, i * 3);
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.2,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
        });

        const stars = new THREE.Points(geometry, material);
        scene.add(stars);

        const animate = () => {
            requestAnimationFrame(animate);
            
            const positions = geometry.attributes.position.array;
            for (let i = 0; i < starsCount; i++) {
                positions[i * 3 + 2] += 2; // Move stars toward camera
                if (positions[i * 3 + 2] > 0) {
                    positions[i * 3 + 2] = -500; // Reset star
                }
            }
            geometry.attributes.position.needsUpdate = true;
            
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

export default WarpDrive;