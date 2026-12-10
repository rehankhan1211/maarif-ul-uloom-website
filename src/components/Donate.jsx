import React, { useState, Suspense, lazy } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, Heart } from 'lucide-react';
import { Reveal3D, TiltCard3D, IslamicGeoOrb3D } from './Motion3D';

const DonateScene3D = lazy(() => import('./DonateScene3D'));

const WHY_DONATE = [
    'Support Quran education',
    'Help poor and orphan children',
    'Maintain madarsa facilities',
    'Fund welfare programs',
];

const WAYS_TO_GIVE = ['One-time', 'Monthly', 'Zakat', 'Sadaqah'];

const Donate = () => {
    const [selectedWay, setSelectedWay] = useState('One-time');
    const [showModal, setShowModal] = useState(false);
    const shouldReduceMotion = useReducedMotion();

    const styles = {
        section: {
            backgroundColor: 'var(--color-primary)',
            color: '#fff',
            position: 'relative',
            overflow: 'hidden',
            perspective: '1200px',
        },
        card: {
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(12px)',
            padding: '32px',
            borderRadius: '18px',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            height: '100%',
            boxShadow: '0 20px 45px rgba(0, 0, 0, 0.18)',
        },
    };

    return (
        <section className="section" style={styles.section}>
            {/* Real-time WebGL 3D Floating Crystals & Astrolabe Ring */}
            {!shouldReduceMotion && (
                <Suspense fallback={null}>
                    <DonateScene3D />
                </Suspense>
            )}

            {/* Subtle 2D/CSS Geometric Accent */}
            <IslamicGeoOrb3D
                size={260}
                opacity={0.08}
                duration={36}
                style={{ position: 'absolute', bottom: '-70px', right: '-60px', zIndex: 1 }}
            />

            <div className="container" style={{ position: 'relative', zIndex: 2 }}>
                <Reveal3D>
                    <div style={{ textAlign: 'center', marginBottom: '50px' }}>
                        <h2 style={{ fontSize: '3rem', color: 'var(--color-secondary)', marginBottom: '20px' }}>Donate</h2>
                        <p style={{ fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto', opacity: 0.94 }}>
                            Your donations help us continue our mission of Islamic education and welfare. Support Quran education and help the underprivileged.
                        </p>
                    </div>
                </Reveal3D>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', marginBottom: '50px' }}>
                    <Reveal3D delay={0.05}>
                        <TiltCard3D maxTilt={8} scaleOnHover={1.02} style={styles.card}>
                            <h3 style={{ fontSize: '1.55rem', marginBottom: '18px', color: 'var(--color-secondary)', transform: 'translateZ(24px)' }}>
                                Why Donate?
                            </h3>
                            <ul style={{ listStyle: 'none', padding: 0, transform: 'translateZ(16px)' }}>
                                {WHY_DONATE.map((item) => (
                                    <li key={item} style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>✓</span> {item}
                                    </li>
                                ))}
                            </ul>
                        </TiltCard3D>
                    </Reveal3D>

                    <Reveal3D delay={0.15}>
                        <TiltCard3D maxTilt={8} scaleOnHover={1.02} style={styles.card}>
                            <h3 style={{ fontSize: '1.55rem', marginBottom: '18px', color: 'var(--color-secondary)', transform: 'translateZ(24px)' }}>
                                Ways to Give
                            </h3>
                            <p style={{ fontSize: '0.95rem', opacity: 0.85, marginBottom: '16px', transform: 'translateZ(14px)' }}>
                                Select a contribution type before proceeding:
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', transform: 'translateZ(22px)' }}>
                                {WAYS_TO_GIVE.map((type) => {
                                    const active = selectedWay === type;
                                    return (
                                        <motion.button
                                            key={type}
                                            type="button"
                                            whileHover={{ scale: 1.07 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setSelectedWay(type)}
                                            style={{
                                                backgroundColor: active ? 'var(--color-secondary)' : 'rgba(255, 255, 255, 0.18)',
                                                color: '#fff',
                                                padding: '9px 18px',
                                                borderRadius: '20px',
                                                fontSize: '0.92rem',
                                                fontWeight: active ? '600' : '500',
                                                border: active ? '1px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                                            }}
                                        >
                                            {type}
                                        </motion.button>
                                    );
                                })}
                            </div>
                        </TiltCard3D>
                    </Reveal3D>
                </div>

                <Reveal3D delay={0.2} style={{ textAlign: 'center' }}>
                    <motion.button
                        onClick={() => setShowModal(true)}
                        whileHover={{ scale: 1.06, y: -3, boxShadow: '0 18px 36px rgba(212, 175, 55, 0.5)' }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        style={{
                            backgroundColor: 'var(--color-secondary)',
                            color: '#fff',
                            padding: '18px 48px',
                            fontSize: '1.18rem',
                            borderRadius: '50px',
                            fontWeight: 'bold',
                            boxShadow: '0 12px 28px rgba(212, 175, 55, 0.4)',
                            border: 'none',
                        }}
                    >
                        Donate Now ({selectedWay})
                    </motion.button>
                </Reveal3D>
            </div>

            {/* Donation Info Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowModal(false)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(10, 20, 14, 0.85)',
                            backdropFilter: 'blur(8px)',
                            zIndex: 2000,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px',
                        }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.88, rotateX: 14 }}
                            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                            exit={{ opacity: 0, scale: 0.9, rotateX: -8 }}
                            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                backgroundColor: '#fff',
                                color: 'var(--color-text)',
                                borderRadius: '20px',
                                padding: '36px 30px',
                                maxWidth: '480px',
                                width: '100%',
                                textAlign: 'center',
                                position: 'relative',
                                boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
                                transformPerspective: 1000,
                            }}
                        >
                            <button
                                onClick={() => setShowModal(false)}
                                aria-label="Close donation dialog"
                                style={{
                                    position: 'absolute',
                                    top: '14px',
                                    right: '14px',
                                    backgroundColor: '#f3f3f3',
                                    color: '#333',
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <X size={18} />
                            </button>
                            <div
                                style={{
                                    width: '56px',
                                    height: '56px',
                                    borderRadius: '50%',
                                    backgroundColor: 'rgba(26, 77, 46, 0.1)',
                                    color: 'var(--color-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 16px',
                                }}
                            >
                                <Heart size={26} />
                            </div>
                            <h3 style={{ fontSize: '1.7rem', marginBottom: '10px' }}>
                                {selectedWay} Contribution
                            </h3>
                            <p style={{ color: 'var(--color-text-light)', marginBottom: '22px', lineHeight: 1.65 }}>
                                JazakAllah Khair for supporting <strong>Ma&apos;arif Ul Uloom</strong>. Please contact our madarsa office in the Contact section below for verified bank transfer, UPI, or receipt details.
                            </p>
                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                <a
                                    href="#contact"
                                    onClick={() => setShowModal(false)}
                                    style={{
                                        backgroundColor: 'var(--color-primary)',
                                        color: '#fff',
                                        padding: '12px 26px',
                                        borderRadius: '50px',
                                        fontWeight: '600',
                                    }}
                                >
                                    Go to Contact Details
                                </a>
                                <button
                                    onClick={() => setShowModal(false)}
                                    style={{
                                        backgroundColor: '#eee',
                                        color: '#333',
                                        padding: '12px 24px',
                                        borderRadius: '50px',
                                        fontWeight: '600',
                                    }}
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default Donate;
