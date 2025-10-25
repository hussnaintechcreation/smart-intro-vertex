import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

declare const THREE: any;

interface StardustFieldProps {
    previewContainerRef?: React.RefObject<HTMLDivElement>;
}

const StardustField: React.FC<StardustFieldProps> = ({ previewContainerRef }) => {
    const localMountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const isPreview = !!previewContainerRef?.current;
        const mountNode = isPreview ? previewContainerRef.current : localMountRef.current;
        
        if (!mountNode || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, mountNode.clientWidth / mountNode.clientHeight, 1, 1000);
        camera.position.z = 1;

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
        });
        renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountNode.appendChild(renderer.domElement);

        const particlesCount = isPreview ? 2000 : 10000;
        const positions = new Float32Array(particlesCount * 3);
        const colors = new Float32Array(particlesCount * 3);

        const color1 = new THREE.Color(0x00F0FF);
        const color2 = new THREE.Color(0xD946EF);

        for (let i = 0; i < particlesCount * 3; i++) {
            positions[i] = (Math.random() - 0.5) * 10;
            const mixedColor = color1.clone().lerp(color2, Math.random());
            mixedColor.toArray(colors, i * 3);
        }

        const particlesGeometry = new THREE.BufferGeometry();
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.015,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false,
            vertexColors: true,
        });

        const particleSystem = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particleSystem);

        const clock = new THREE.Clock();

        const animate = () => {
            requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();
            particleSystem.rotation.y = elapsedTime * 0.05;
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

export default StardustField;