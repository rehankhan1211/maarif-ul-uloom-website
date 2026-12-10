import React, { useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import { WebGLErrorBoundary } from './Motion3D';

const FloatingDonateGems = () => {
    const groupRef = useRef(null);
    const ringRef = useRef(null);
    const gemLeftRef = useRef(null);
    const gemRightRef = useRef(null);

    useFrame((state, delta) => {
        if (groupRef.current) {
            const targetX = state.pointer.x * 0.3;
            const targetY = state.pointer.y * 0.2;
            groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetX, 0.04);
            groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -targetY, 0.04);
        }
        if (ringRef.current) {
            ringRef.current.rotation.z += delta * 0.18;
            ringRef.current.rotation.y += delta * 0.12;
        }
        if (gemLeftRef.current) {
            gemLeftRef.current.rotation.y += delta * 0.35;
        }
        if (gemRightRef.current) {
            gemRightRef.current.rotation.y -= delta * 0.3;
        }
    });

    return (
        <group ref={groupRef}>
            {/* Left Floating Golden Torus Knot / Ring */}
            <Float speed={1.5} floatIntensity={0.6} rotationIntensity={0.3}>
                <group position={[-3.6, 0.4, -1.5]} ref={gemLeftRef}>
                    <mesh>
                        <icosahedronGeometry args={[0.68, 0]} />
                        <meshStandardMaterial
                            color="#D4AF37"
                            metalness={0.85}
                            roughness={0.22}
                            emissive="#5C4308"
                            emissiveIntensity={0.25}
                        />
                    </mesh>
                    <mesh scale={1.25}>
                        <icosahedronGeometry args={[0.68, 0]} />
                        <meshBasicMaterial color="#F2D57E" wireframe transparent opacity={0.35} />
                    </mesh>
                </group>
            </Float>

            {/* Right Floating Astrolabe Ring + Crystal */}
            <Float speed={1.4} floatIntensity={0.55} rotationIntensity={0.25}>
                <group position={[3.5, -0.35, -1.6]}>
                    <mesh ref={ringRef} rotation={[0.8, 0.3, 0]}>
                        <torusGeometry args={[1.05, 0.03, 16, 80]} />
                        <meshStandardMaterial color="#E5C565" metalness={0.9} roughness={0.18} />
                    </mesh>
                    <mesh ref={gemRightRef}>
                        <octahedronGeometry args={[0.52, 0]} />
                        <meshStandardMaterial
                            color="#D4AF37"
                            metalness={0.88}
                            roughness={0.18}
                            emissive="#6A4E0B"
                            emissiveIntensity={0.3}
                        />
                    </mesh>
                </group>
            </Float>

            <Sparkles
                count={75}
                scale={[11, 6, 4]}
                size={2.4}
                speed={0.3}
                opacity={0.6}
                color="#F2D57E"
            />
        </group>
    );
};

const DonateScene3D = () => {
    return (
        <WebGLErrorBoundary>
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 1,
                    pointerEvents: 'none',
                    opacity: 0.75,
                }}
            >
                <Canvas
                    dpr={[1, 1.5]}
                    camera={{ position: [0, 0, 5.8], fov: 48 }}
                    gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
                    eventSource={typeof document !== 'undefined' ? document.body : undefined}
                    eventPrefix="client"
                >
                    <ambientLight intensity={0.8} color="#FFF8E7" />
                    <directionalLight position={[4, 5, 5]} intensity={2.0} color="#FFE7A3" />
                    <pointLight position={[-3, 1, 2]} intensity={1.8} color="#D4AF37" />
                    <pointLight position={[3, -1, 2]} intensity={1.8} color="#E5C565" />

                    <FloatingDonateGems />
                </Canvas>
            </div>
        </WebGLErrorBoundary>
    );
};

export default DonateScene3D;
