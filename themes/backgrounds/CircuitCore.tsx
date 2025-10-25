import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

declare const THREE: any;

interface CircuitCoreProps {
    previewContainerRef?: React.RefObject<HTMLDivElement>;
}

const CircuitCore: React.FC<CircuitCoreProps> = ({ previewContainerRef }) => {
    const localMountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const isPreview = !!previewContainerRef?.current;
        const mountNode = isPreview ? previewContainerRef.current : localMountRef.current;
        
        if (!mountNode || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, mountNode.clientWidth / mountNode.clientHeight, 0.1, 1000);
        camera.position.z = 50;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
        mountNode.appendChild(renderer.domElement);
        
        const group = new THREE.Group();
        scene.add(group);

        const vertices = [];
        const connections = isPreview ? 80 : 300;
        for (let i = 0; i < connections; i++) {
            const x = Math.random() * 100 - 50;
            const y = Math.random() * 100 - 50;
            const z = Math.random() * 100 - 50;
            vertices.push(x, y, z);
        }

        const lineGeometry = new THREE.BufferGeometry();
        lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffA500, transparent: true, opacity: 0.3 });
        const line = new THREE.LineSegments(lineGeometry, lineMaterial);
        group.add(line);

        const pointsGeometry = new THREE.BufferGeometry();
        pointsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        const pointsMaterial = new THREE.PointsMaterial({ color: 0x00ffff, size: 0.5, blending: THREE.AdditiveBlending, transparent: true });
        const points = new THREE.Points(pointsGeometry, pointsMaterial);
        group.add(points);

        const clock = new THREE.Clock();
        
        const animate = () => {
            requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();
            
            group.rotation.y = elapsedTime * 0.1;
            group.rotation.x = elapsedTime * 0.05;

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

export default CircuitCore;