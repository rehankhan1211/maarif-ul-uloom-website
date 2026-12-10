import React, { useRef } from 'react';
import {
    motion,
    useMotionValue,
    useSpring,
    useTransform,
    useScroll,
    useReducedMotion
} from 'framer-motion';

/**
 * Fixed golden scroll-progress indicator along the top of the viewport.
 */
export const ScrollProgressBar = () => {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 180,
        damping: 30,
        restDelta: 0.001
    });

    return (
        <motion.div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: 'linear-gradient(90deg, var(--color-secondary), #F5D77F, var(--color-secondary))',
                transformOrigin: '0% 50%',
                scaleX,
                zIndex: 1100,
                pointerEvents: 'none',
                boxShadow: '0 0 10px rgba(212, 175, 55, 0.6)'
            }}
        />
    );
};

/**
 * Interactive mouse-tracking 3D perspective card with optional golden glare sheen.
 */
export const TiltCard3D = ({
    children,
    style = {},
    className = '',
    maxTilt = 10,
    scaleOnHover = 1.02,
    glare = true,
    onClick
}) => {
    const cardRef = useRef(null);
    const shouldReduceMotion = useReducedMotion();

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const glareX = useMotionValue(50);
    const glareY = useMotionValue(50);
    const glareOpacity = useMotionValue(0);

    const springConfig = { stiffness: 260, damping: 22, mass: 0.6 };
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]), springConfig);
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]), springConfig);
    const smoothGlareOpacity = useSpring(glareOpacity, { stiffness: 200, damping: 25 });

    const glareBackground = useTransform(
        [glareX, glareY],
        ([x, y]) =>
            `radial-gradient(circle at ${x}% ${y}%, rgba(212, 175, 55, 0.22), rgba(255, 255, 255, 0.06) 40%, transparent 70%)`
    );

    const handleMouseMove = (e) => {
        if (shouldReduceMotion || !cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;

        mouseX.set(px - 0.5);
        mouseY.set(py - 0.5);
        glareX.set(px * 100);
        glareY.set(py * 100);
        glareOpacity.set(1);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
        glareOpacity.set(0);
    };

    return (
        <motion.div
            ref={cardRef}
            className={className}
            onClick={onClick}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            whileHover={shouldReduceMotion ? undefined : { scale: scaleOnHover }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            style={{
                perspective: 1000,
                transformStyle: 'preserve-3d',
                rotateX: shouldReduceMotion ? 0 : rotateX,
                rotateY: shouldReduceMotion ? 0 : rotateY,
                position: 'relative',
                willChange: 'transform',
                ...style
            }}
        >
            {children}
            {glare && !shouldReduceMotion && (
                <motion.div
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: 'inherit',
                        background: glareBackground,
                        opacity: smoothGlareOpacity,
                        pointerEvents: 'none',
                        zIndex: 3
                    }}
                />
            )}
        </motion.div>
    );
};

/**
 * Scroll-triggered 3D entrance animation wrapper.
 */
export const Reveal3D = ({
    children,
    delay = 0,
    y = 36,
    rotateX = 12,
    style = {},
    className = ''
}) => {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            className={className}
            initial={
                shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y, rotateX, scale: 0.96 }
            }
            whileInView={
                shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, rotateX: 0, scale: 1 }
            }
            viewport={{ once: true, amount: 0.15 }}
            transition={{
                duration: 0.65,
                delay,
                ease: [0.22, 1, 0.36, 1]
            }}
            style={{
                transformPerspective: 1000,
                transformStyle: 'preserve-3d',
                ...style
            }}
        >
            {children}
        </motion.div>
    );
};

/**
 * Decorative 3D rotating 8-point Islamic geometric star motif (Rub el Hizb).
 */
export const IslamicGeoOrb3D = ({
    size = 340,
    opacity = 0.16,
    duration = 36,
    color = '#D4AF37',
    style = {}
}) => {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            aria-hidden="true"
            animate={
                shouldReduceMotion
                    ? undefined
                    : {
                          rotateZ: [0, 360],
                          rotateX: [18, 32, 18],
                          rotateY: [-18, 18, -18]
                      }
            }
            transition={{
                rotateZ: { duration, repeat: Infinity, ease: 'linear' },
                rotateX: { duration: duration * 0.4, repeat: Infinity, ease: 'easeInOut' },
                rotateY: { duration: duration * 0.5, repeat: Infinity, ease: 'easeInOut' }
            }}
            style={{
                width: size,
                height: size,
                opacity,
                pointerEvents: 'none',
                transformStyle: 'preserve-3d',
                transformPerspective: 900,
                ...style
            }}
        >
            <svg viewBox="0 0 200 200" width="100%" height="100%" fill="none">
                {/* Outer ornamental circle */}
                <circle cx="100" cy="100" r="92" stroke={color} strokeWidth="1" strokeDasharray="4 6" />
                <circle cx="100" cy="100" r="78" stroke={color} strokeWidth="1.2" />
                {/* Two overlapping squares forming an 8-point Islamic star */}
                <rect x="44" y="44" width="112" height="112" stroke={color} strokeWidth="1.5" />
                <rect
                    x="44"
                    y="44"
                    width="112"
                    height="112"
                    stroke={color}
                    strokeWidth="1.5"
                    transform="rotate(45 100 100)"
                />
                {/* Inner star & core */}
                <rect x="68" y="68" width="64" height="64" stroke={color} strokeWidth="1" />
                <rect
                    x="68"
                    y="68"
                    width="64"
                    height="64"
                    stroke={color}
                    strokeWidth="1"
                    transform="rotate(45 100 100)"
                />
                <circle cx="100" cy="100" r="14" stroke={color} strokeWidth="1.5" />
            </svg>
        </motion.div>
    );
};

/**
 * Shared ErrorBoundary for WebGL canvases so devices without WebGL degrade gracefully.
 */
export class WebGLErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError() {
        return { hasError: true };
    }
    render() {
        if (this.state.hasError) return null;
        return this.props.children;
    }
}

