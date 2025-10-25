import React, { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

declare const THREE: any;

interface PrimaryGlobeProps {
    previewContainerRef?: React.RefObject<HTMLDivElement>;
}

const PrimaryGlobe: React.FC<PrimaryGlobeProps> = ({ previewContainerRef }) => {
    const localMountRef = useRef<HTMLDivElement>(null);
    const mouse = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const isPreview = !!previewContainerRef?.current;
        const mountNode = isPreview ? previewContainerRef.current : localMountRef.current;

        if (!mountNode || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x050515, 0.001);
        
        const camera = new THREE.PerspectiveCamera(75, mountNode.clientWidth / mountNode.clientHeight, 0.1, 1000);
        camera.position.z = 5;

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountNode.appendChild(renderer.domElement);
        
        // Central Logo-like object
        const geometry = new THREE.TorusKnotGeometry(1.2, 0.35, 100, 16);
        const material = new THREE.MeshStandardMaterial({
            color: 0x007BFF,
            metalness: 0.8,
            roughness: 0.2,
            emissive: '#0066FF',
            emissiveIntensity: 0.1
        });
        const knot = new THREE.Mesh(geometry, material);
        scene.add(knot);
        
        // Lighting
        const pointLight1 = new THREE.PointLight(0x00F0FF, 3, 100);
        pointLight1.position.set(5, 5, 5);
        scene.add(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0x0066FF, 2, 100);
        pointLight2.position.set(-5, -5, -5);
        scene.add(pointLight2);
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
        scene.add(ambientLight);

        // Particle System
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = isPreview ? 2000 : 7000;
        const posArray = new Float32Array(particlesCount * 3);
        for (let i = 0; i < particlesCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * (isPreview ? 10 : 25);
        }
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const particlesMaterial = new THREE.PointsMaterial({
             size: isPreview ? 0.03 : 0.01,
             color: 0x4FC3F7,
             blending: THREE.AdditiveBlending,
             transparent: true,
             opacity: 0.7
        });
        const particleMesh = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particleMesh);

        const clock = new THREE.Clock();

        const animate = () => {
            requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();

            knot.rotation.y = elapsedTime * 0.1;
            knot.rotation.x = elapsedTime * 0.05;
            
            particleMesh.rotation.y = -elapsedTime * 0.03;

            // Make camera react to mouse movement (only if not in preview)
            if (!isPreview) {
                camera.position.x += (mouse.current.x * 2 - camera.position.x) * 0.02;
                camera.position.y += (-mouse.current.y * 2 - camera.position.y) * 0.02;
            }
            camera.lookAt(scene.position);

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
        
        const handleMouseMove = (event: MouseEvent) => {
            if (!isPreview) {
                mouse.current.x = (event.clientX / window.innerWidth) - 0.5;
                mouse.current.y = (event.clientY / window.innerHeight) - 0.5;
            }
        }

        let resizeObserver: ResizeObserver;
        if (isPreview) {
            resizeObserver = new ResizeObserver(handleResize);
            resizeObserver.observe(mountNode);
        } else {
            window.addEventListener('resize', handleResize);
            window.addEventListener('mousemove', handleMouseMove);
        }

        return () => {
            if (resizeObserver) resizeObserver.disconnect();
            else {
                window.removeEventListener('resize', handleResize);
                window.removeEventListener('mousemove', handleMouseMove);
            }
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

export default PrimaryGlobe;
