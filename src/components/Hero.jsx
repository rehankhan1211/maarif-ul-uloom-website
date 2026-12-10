import React, { Suspense, lazy } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { IslamicGeoOrb3D } from './Motion3D';

const HeroScene3D = lazy(() => import('./HeroScene3D'));

const FLOATING_PARTICLES = [
    { top: '18%', left: '12%', size: 6, duration: 5.5, delay: 0 },
    { top: '28%', left: '84%', size: 8, duration: 6.5, delay: 0.8 },
    { top: '72%', left: '18%', size: 5, duration: 7.0, delay: 1.2 },
    { top: '65%', left: '88%', size: 7, duration: 5.8, delay: 0.4 },
    { top: '42%', left: '8%', size: 4, duration: 6.2, delay: 1.5 },
    { top: '82%', left: '72%', size: 6, duration: 6.8, delay: 0.6 },
];

const Hero = () => {
    const shouldReduceMotion = useReducedMotion();
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
    const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });

    // Multi-depth 3D parallax transforms
    const bgX = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
    const bgY = useTransform(smoothY, [-0.5, 0.5], [16, -16]);
    const contentRotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
    const contentRotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);

    const handleMouseMove = (e) => {
        if (shouldReduceMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
        mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    const styles = {
        section: {
            minHeight: '100vh',
            width: '100%',
            paddingTop: '130px',
            paddingBottom: '70px',
            backgroundColor: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            color: '#fff',
            position: 'relative',
            overflow: 'hidden',
            perspective: '1200px',
        },
        bgLayer: {
            position: 'absolute',
            inset: '-30px',
            backgroundImage: `linear-gradient(160deg, rgba(16, 52, 30, 0.88), rgba(26, 77, 46, 0.72)), url('https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=2070&auto=format&fit=crop')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: 0,
        },
        content: {
            maxWidth: '840px',
            padding: '20px',
            margin: '0 auto',
            position: 'relative',
            zIndex: 2,
            transformStyle: 'preserve-3d',
        },
        tagline: {
            display: 'inline-block',
            fontSize: '1.05rem',
            letterSpacing: '2.5px',
            textTransform: 'uppercase',
            color: 'var(--color-secondary)',
            marginBottom: '22px',
            fontWeight: '600',
            padding: '8px 20px',
            borderRadius: '50px',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            backgroundColor: 'rgba(212, 175, 55, 0.08)',
            backdropFilter: 'blur(6px)',
        },
        heading: {
            fontSize: 'min(3.85rem, 11vw)',
            marginBottom: '22px',
            color: '#fff',
            textShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
        },
        description: {
            fontSize: '1.18rem',
            marginBottom: '42px',
            opacity: 0.92,
            lineHeight: 1.65,
        },
        ctaButton: {
            display: 'inline-block',
            padding: '16px 42px',
            backgroundColor: 'var(--color-secondary)',
            color: '#fff',
            borderRadius: '50px',
            fontSize: '1.1rem',
            fontWeight: '600',
            border: '2px solid var(--color-secondary)',
            boxShadow: '0 12px 28px rgba(212, 175, 55, 0.35)',
        },
    };

    return (
        <section
            style={styles.section}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            {/* Parallax Background Image */}
            <motion.div
                aria-hidden="true"
                style={{
                    ...styles.bgLayer,
                    x: shouldReduceMotion ? 0 : bgX,
                    y: shouldReduceMotion ? 0 : bgY,
                    scale: 1.06,
                }}
            />

            {/* Real-time WebGL 3D Islamic Geometric Scene (lazy-loaded) */}
            {!shouldReduceMotion && (
                <Suspense fallback={null}>
                    <HeroScene3D />
                </Suspense>
            )}

            {/* Subtle SVG 3D Geometric Backdrop for depth & fallback */}
            <motion.div
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    bottom: '-70px',
                    left: '-70px',
                    zIndex: 1,
                    x: shouldReduceMotion ? 0 : bgX,
                    y: shouldReduceMotion ? 0 : bgY,
                }}
            >
                <IslamicGeoOrb3D size={300} opacity={0.1} duration={34} />
            </motion.div>

            {/* Floating Golden Light Particles */}
            {!shouldReduceMotion &&
                FLOATING_PARTICLES.map((p, idx) => (
                    <motion.span
                        key={idx}
                        aria-hidden="true"
                        animate={{
                            y: [0, -22, 0],
                            opacity: [0.25, 0.8, 0.25],
                            scale: [1, 1.35, 1],
                        }}
                        transition={{
                            duration: p.duration,
                            delay: p.delay,
                            repeat: Infinity,
                            ease: 'easeInOut',
                        }}
                        style={{
                            position: 'absolute',
                            top: p.top,
                            left: p.left,
                            width: p.size,
                            height: p.size,
                            borderRadius: '50%',
                            backgroundColor: 'var(--color-secondary)',
                            boxShadow: '0 0 12px rgba(212, 175, 55, 0.9)',
                            zIndex: 1,
                            pointerEvents: 'none',
                        }}
                    />
                ))}

            {/* 3D Tilting Foreground Content */}
            <div className="container" style={{ position: 'relative', zIndex: 2 }}>
                <motion.div
                    style={{
                        ...styles.content,
                        rotateX: shouldReduceMotion ? 0 : contentRotateX,
                        rotateY: shouldReduceMotion ? 0 : contentRotateY,
                    }}
                >
                    <motion.div
                        initial={{ opacity: 0, y: 24, rotateX: 18 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        style={styles.tagline}
                    >
                        Nurturing Faith, Knowledge, and Moral Values
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 32, rotateX: 14, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                        style={styles.heading}
                    >
                        Welcome to Jamaih Islamiyah Ma'arif UL Uloom (Madni School)
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 0.92, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        style={styles.description}
                    >
                        A place dedicated to providing quality Islamic education to children and students.
                        Focusing on the Holy Quran, Islamic values, moral ethics, and character building
                        in a peaceful and nurturing environment.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.36 }}
                    >
                        <motion.a
                            href="#about"
                            style={styles.ctaButton}
                            className="cta-hover"
                            whileHover={{ scale: 1.06, y: -3, boxShadow: '0 18px 36px rgba(212, 175, 55, 0.45)' }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        >
                            Learn More
                        </motion.a>
                    </motion.div>
                </motion.div>
            </div>

            {/* Subtle Scroll Down Prompt */}
            <motion.a
                href="#about"
                aria-label="Scroll to About section"
                animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                    position: 'absolute',
                    bottom: '22px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 2,
                    color: 'rgba(255,255,255,0.75)',
                }}
            >
                <ChevronDown size={28} />
            </motion.a>

            <style>{`
                .cta-hover:hover {
                    background-color: transparent !important;
                    color: var(--color-secondary) !important;
                }
            `}</style>
        </section>
    );
};

export default Hero;
