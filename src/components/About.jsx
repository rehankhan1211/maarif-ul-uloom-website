import React from 'react';
import { motion } from 'framer-motion';
import { Reveal3D, TiltCard3D } from './Motion3D';

const PILLARS = ['Authentic Knowledge', 'Moral Character', 'Safe Environment', 'Non-Profit Welfare'];

const About = () => {
    return (
        <section className="section" style={{ backgroundColor: '#fff', perspective: '1000px' }}>
            <div className="container">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', alignItems: 'center', textAlign: 'center' }}>
                    <Reveal3D>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '12px' }}>About Us</h2>
                        <motion.div
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.15 }}
                            style={{
                                width: '70px',
                                height: '4px',
                                backgroundColor: 'var(--color-secondary)',
                                margin: '0 auto',
                                borderRadius: '2px'
                            }}
                        />
                    </Reveal3D>

                    <Reveal3D delay={0.1} style={{ width: '100%', maxWidth: '880px' }}>
                        <TiltCard3D
                            maxTilt={5}
                            scaleOnHover={1.01}
                            style={{
                                backgroundColor: 'var(--color-background)',
                                padding: '42px 36px',
                                borderRadius: '20px',
                                border: '1px solid rgba(212, 175, 55, 0.28)',
                                boxShadow: '0 20px 45px rgba(26, 77, 46, 0.08)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '20px',
                                alignItems: 'center'
                            }}
                        >
                            <p style={{ fontSize: '1.12rem', maxWidth: '780px', color: 'var(--color-text-light)', transform: 'translateZ(20px)' }}>
                                <strong>Ma'arif Ul Uloom</strong> is a non-profit Islamic educational institution established with the goal of spreading authentic Islamic knowledge among young children and students. Our madarsa provides a safe, disciplined, and spiritually enriching environment where students learn the teachings of Islam along with essential moral values.
                            </p>

                            <p style={{ fontSize: '1.12rem', maxWidth: '780px', color: 'var(--color-text-light)', transform: 'translateZ(20px)' }}>
                                We believe education is the key to building a better future, and our efforts are focused on shaping students with good character, strong faith, and ethical behavior.
                            </p>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', marginTop: '8px', transform: 'translateZ(28px)' }}>
                                {PILLARS.map((pillar) => (
                                    <span
                                        key={pillar}
                                        style={{
                                            padding: '8px 18px',
                                            borderRadius: '50px',
                                            backgroundColor: '#fff',
                                            color: 'var(--color-primary)',
                                            fontSize: '0.88rem',
                                            fontWeight: '600',
                                            border: '1px solid rgba(26, 77, 46, 0.15)',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
                                        }}
                                    >
                                        {pillar}
                                    </span>
                                ))}
                            </div>
                        </TiltCard3D>
                    </Reveal3D>
                </div>
            </div>
        </section>
    );
};

export default About;
