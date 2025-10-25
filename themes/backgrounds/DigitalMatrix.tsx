import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

declare const THREE: any;

interface DigitalMatrixProps {
    previewContainerRef?: React.RefObject<HTMLDivElement>;
}

const DigitalMatrix: React.FC<DigitalMatrixProps> = ({ previewContainerRef }) => {
    const localMountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const isPreview = !!previewContainerRef?.current;
        const mountNode = isPreview ? previewContainerRef.current : localMountRef.current;
        
        if (!mountNode || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, mountNode.clientWidth / mountNode.clientHeight, 0.1, 1000);
        camera.position.z = 2;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
        mountNode.appendChild(renderer.domElement);

        const particlesCount = isPreview ? 2000 : 10000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particlesCount * 3);
        const velocities = new Float32Array(particlesCount);
        
        const loader = new THREE.TextureLoader();
        const texture = loader.load('https://assets.codepen.io/127738/katakana.png');

        for (let i = 0; i < particlesCount; i++) {
            positions[i * 3] = Math.random() * 10 - 5; // x
            positions[i * 3 + 1] = Math.random() * 10 - 5; // y
            positions[i * 3 + 2] = Math.random() * 10 - 5; // z
            velocities[i] = 0.01 + Math.random() * 0.02;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            size: 0.05,
            color: 0x00ff41,
            map: texture,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthTest: false,
        });

        const points = new THREE.Points(geometry, material);
        scene.add(points);

        const animate = () => {
            requestAnimationFrame(animate);

            const positions = geometry.attributes.position.array;
            for (let i = 0; i < particlesCount; i++) {
                positions[i * 3 + 1] -= velocities[i];
                if (positions[i * 3 + 1] < -5) {
                    positions[i * 3 + 1] = 5;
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

export default DigitalMatrix;