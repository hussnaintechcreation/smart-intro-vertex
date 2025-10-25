import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

declare const THREE: any;

interface GlitchscapeProps {
    previewContainerRef?: React.RefObject<HTMLDivElement>;
}

const Glitchscape: React.FC<GlitchscapeProps> = ({ previewContainerRef }) => {
    const localMountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const isPreview = !!previewContainerRef?.current;
        const mountNode = isPreview ? previewContainerRef.current : localMountRef.current;
        
        if (!mountNode || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, mountNode.clientWidth / mountNode.clientHeight, 0.1, 1000);
        camera.position.z = 5;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
        mountNode.appendChild(renderer.domElement);

        const particlesCount = isPreview ? 2000 : 8000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particlesCount * 3);
        const colors = new Float32Array(particlesCount * 3);
        
        const color1 = new THREE.Color(0xff007f); // Hot Pink
        const color2 = new THREE.Color(0x00ffff); // Cyan

        for (let i = 0; i < particlesCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 10;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

            const mixedColor = color1.clone().lerp(color2, Math.random());
            mixedColor.toArray(colors, i * 3);
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.02,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
        });
        
        const points = new THREE.Points(geometry, material);
        scene.add(points);
        
        let glitchCounter = 0;

        const animate = () => {
            requestAnimationFrame(animate);
            
            glitchCounter++;
            if (glitchCounter % 5 === 0) {
                const positions = geometry.attributes.position.array;
                const jitterCount = isPreview ? 20 : 100;
                for (let i = 0; i < jitterCount; i++) { 
                    const randomIndex = Math.floor(Math.random() * particlesCount);
                    positions[randomIndex * 3] += (Math.random() - 0.5) * 0.5;
                    positions[randomIndex * 3 + 1] += (Math.random() - 0.5) * 0.5;
                }
                geometry.attributes.position.needsUpdate = true;
            }

            points.rotation.y += 0.001;
            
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

export default Glitchscape;