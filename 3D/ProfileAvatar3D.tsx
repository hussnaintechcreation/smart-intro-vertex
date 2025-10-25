import React, { useEffect, useRef } from 'react';

declare const THREE: any;

interface ProfileAvatar3DProps {
    size: number;
}

const ProfileAvatar3D: React.FC<ProfileAvatar3DProps> = ({ size }) => {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current || typeof THREE === 'undefined') return;

        const currentMount = mountRef.current;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

        renderer.setSize(size, size);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);
        
        const geometry = new THREE.IcosahedronGeometry(1.2, 1);
        const material = new THREE.PointsMaterial({
            color: 0x007BFF,
            size: 0.05,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.8,
        });
        const points = new THREE.Points(geometry, material);
        scene.add(points);

        const wireframeMaterial = new THREE.MeshBasicMaterial({
            color: 0x4FC3F7,
            wireframe: true,
            transparent: true,
            opacity: 0.1,
        });
        const wireframe = new THREE.Mesh(geometry, wireframeMaterial);
        wireframe.scale.set(0.99, 0.99, 0.99); // Slightly smaller to be inside the points
        scene.add(wireframe);


        camera.position.z = 2.5;

        const animate = () => {
            if (!mountRef.current) return; // Stop animation if component unmounts
            requestAnimationFrame(animate);
            points.rotation.y += 0.002;
            points.rotation.x += 0.001;
            wireframe.rotation.y += 0.002;
            wireframe.rotation.x += 0.001;
            renderer.render(scene, camera);
        };

        animate();

        return () => {
            currentMount.removeChild(renderer.domElement);
        };
    }, [size]);

    return <div ref={mountRef} style={{ width: size, height: size }} />;
};

export default ProfileAvatar3D;