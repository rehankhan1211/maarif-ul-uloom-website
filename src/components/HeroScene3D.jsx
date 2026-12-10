import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import { WebGLErrorBoundary } from './Motion3D';

/**
 * Creates a hollow beveled 3D square frame geometry for the 8-point Islamic star.
 */
function createSquareFrameGeometry(outerSize = 2.4, innerSize = 1.9, depth = 0.14) {
    const outerHalf = outerSize / 2;
    const innerHalf = innerSize / 2;

    const shape = new THREE.Shape();
    shape.moveTo(-outerHalf, -outerHalf);
    shape.lineTo(outerHalf, -outerHalf);
    shape.lineTo(outerHalf, outerHalf);
    shape.lineTo(-outerHalf, outerHalf);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-innerHalf, -innerHalf);
    hole.lineTo(innerHalf, -innerHalf);
    hole.lineTo(innerHalf, innerHalf);
    hole.lineTo(-innerHalf, innerHalf);
    hole.closePath();

    shape.holes.push(hole);

    const geom = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.035,
        bevelSegments: 3,
    });
    geom.center();
    return geom;
}

/**
 * 3D Islamic 8-point star (Rub el Hizb) with beveled metallic gold frames,
 * emerald crystal core, and orbiting astrolabe rings.
 */
const IslamicStarSculpture = ({ scale = 1 }) => {
    const groupRef = useRef(null);
    const ringOneRef = useRef(null);
    const ringTwoRef = useRef(null);
    const coreRef = useRef(null);

    const frameGeo = useMemo(() => createSquareFrameGeometry(2.5, 2.05, 0.14), []);
    const innerFrameGeo = useMemo(() => createSquareFrameGeometry(1.55, 1.3, 0.1), []);

    useFrame((state, delta) => {
        const t = state.clock.elapsedTime;
        if (groupRef.current) {
            groupRef.current.rotation.y += delta * 0.18;
            groupRef.current.rotation.x = Math.sin(t * 0.4) * 0.18 + 0.15;
        }
        if (ringOneRef.current) {
            ringOneRef.current.rotation.z += delta * 0.28;
            ringOneRef.current.rotation.x = Math.cos(t * 0.5) * 0.35 + 0.7;
        }
        if (ringTwoRef.current) {
            ringTwoRef.current.rotation.y -= delta * 0.24;
            ringTwoRef.current.rotation.z += delta * 0.12;
        }
        if (coreRef.current) {
            coreRef.current.rotation.y -= delta * 0.45;
            coreRef.current.rotation.x += delta * 0.25;
        }
    });

    const goldMaterialProps = {
        color: '#D4AF37',
        metalness: 0.88,
        roughness: 0.2,
        emissive: '#5C4308',
        emissiveIntensity: 0.28,
    };

    return (
        <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.65}>
            <group ref={groupRef} scale={scale}>
                {/* Outer 8-point Islamic Star */}
                <mesh geometry={frameGeo}>
                    <meshStandardMaterial {...goldMaterialProps} />
                </mesh>
                <mesh geometry={frameGeo} rotation={[0, 0, Math.PI / 4]}>
                    <meshStandardMaterial {...goldMaterialProps} />
                </mesh>

                {/* Inner 8-point Star */}
                <mesh geometry={innerFrameGeo} rotation={[0, 0, Math.PI / 8]}>
                    <meshStandardMaterial
                        color="#F2D57E"
                        metalness={0.9}
                        roughness={0.18}
                        emissive="#7A5B10"
                        emissiveIntensity={0.32}
                    />
                </mesh>
                <mesh geometry={innerFrameGeo} rotation={[0, 0, (Math.PI * 3) / 8]}>
                    <meshStandardMaterial
                        color="#F2D57E"
                        metalness={0.9}
                        roughness={0.18}
                        emissive="#7A5B10"
                        emissiveIntensity={0.32}
                    />
                </mesh>

                {/* Emerald Crystal Core */}
                <group ref={coreRef}>
                    <mesh>
                        <octahedronGeometry args={[0.52, 0]} />
                        <meshStandardMaterial
                            color="#2A6E45"
                            metalness={0.4}
                            roughness={0.15}
                            emissive="#1A4D2E"
                            emissiveIntensity={0.6}
                        />
                    </mesh>
                    <mesh scale={1.12}>
                        <octahedronGeometry args={[0.52, 0]} />
                        <meshBasicMaterial color="#D4AF37" wireframe transparent opacity={0.45} />
                    </mesh>
                </group>

                {/* Orbiting Astrolabe Rings */}
                <mesh ref={ringOneRef} rotation={[0.7, 0.2, 0]}>
                    <torusGeometry args={[2.18, 0.025, 16, 96]} />
                    <meshStandardMaterial color="#E5C565" metalness={0.92} roughness={0.15} />
                </mesh>

                <mesh ref={ringTwoRef} rotation={[-0.6, 0.8, 0.3]}>
                    <torusGeometry args={[2.52, 0.018, 16, 96]} />
                    <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.22} />
                </mesh>
            </group>
        </Float>
    );
};

/**
 * Interactive camera & scene group that responds smoothly to pointer movement.
 */
const HeroRig = () => {
    const rigRef = useRef(null);

    useFrame((state) => {
        if (!rigRef.current) return;
        const targetX = state.pointer.x * 0.45;
        const targetY = state.pointer.y * 0.28;
        rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetX, 0.05);
        rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, -targetY, 0.05);
    });

    return (
        <group ref={rigRef}>
            {/* Primary 3D Islamic Geometric Sculpture on the right */}
            <group position={[2.8, 0.2, -1.2]}>
                <IslamicStarSculpture scale={0.92} />
            </group>

            {/* Secondary smaller floating star on the lower left */}
            <group position={[-3.3, -1.35, -2.2]}>
                <IslamicStarSculpture scale={0.48} />
            </group>

            {/* Golden ambient sparkles floating in 3D space */}
            <Sparkles
                count={110}
                scale={[12, 7, 6]}
                size={2.8}
                speed={0.35}
                opacity={0.7}
                color="#F2D57E"
            />
        </group>
    );
};

const HeroScene3D = () => {
    return (
        <WebGLErrorBoundary>
            <div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 1,
                    pointerEvents: 'none',
                }}
            >
                <Canvas
                    dpr={[1, 1.5]}
                    camera={{ position: [0, 0, 6.2], fov: 48 }}
                    gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
                    eventSource={typeof document !== 'undefined' ? document.body : undefined}
                    eventPrefix="client"
                >
                    <ambientLight intensity={0.75} color="#FFF8E7" />
                    <directionalLight position={[5, 6, 5]} intensity={2.2} color="#FFE7A3" />
                    <directionalLight position={[-5, -4, 3]} intensity={1.1} color="#4AA96C" />
                    <pointLight position={[2.8, 0.4, 2.2]} intensity={2.4} distance={10} color="#D4AF37" />
                    <pointLight position={[-3.2, -1.2, 1.5]} intensity={1.4} distance={8} color="#E5C565" />

                    <HeroRig />
                </Canvas>
            </div>
        </WebGLErrorBoundary>
    );
};

export default HeroScene3D;
