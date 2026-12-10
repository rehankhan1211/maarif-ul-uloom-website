import React from 'react';
import { Reveal3D, TiltCard3D } from './Motion3D';

const MISSION_ITEMS = [
    'To provide Quranic education with proper Tajweed',
    'To teach basic Islamic knowledge and practices',
    'To instill moral values, discipline, and ethics',
    'To support underprivileged children through welfare programs',
    'To promote peace, respect, and compassion in society'
];

const VisionMission = () => {
    const styles = {
        card: {
            padding: '40px',
            backgroundColor: '#fff',
            borderRadius: '18px',
            boxShadow: '0 16px 38px rgba(26, 77, 46, 0.08)',
            height: '100%',
            borderTop: '5px solid var(--color-primary)',
            borderBottom: '1px solid rgba(212, 175, 55, 0.25)',
        },
        heading: {
            fontSize: '2rem',
            marginBottom: '20px',
            color: 'var(--color-primary)',
            transform: 'translateZ(28px)',
        },
        list: {
            listStyle: 'none',
            padding: 0,
            transform: 'translateZ(18px)',
        },
        listItem: {
            marginBottom: '12px',
            paddingLeft: '25px',
            position: 'relative',
            fontSize: '1.05rem',
            color: 'var(--color-text-light)',
        }
    };

    return (
        <section className="section" style={{ backgroundColor: 'var(--color-background)', perspective: '1200px' }}>
            <div className="container">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
                    <Reveal3D delay={0.05}>
                        <TiltCard3D maxTilt={8} scaleOnHover={1.025} style={styles.card}>
                            <h3 style={styles.heading}>Our Vision</h3>
                            <p style={{ fontSize: '1.12rem', lineHeight: 1.8, color: 'var(--color-text-light)', transform: 'translateZ(18px)' }}>
                                To create a generation that is morally strong, spiritually aware, and guided by the teachings of the Quran and Sunnah.
                            </p>
                        </TiltCard3D>
                    </Reveal3D>

                    <Reveal3D delay={0.18}>
                        <TiltCard3D maxTilt={8} scaleOnHover={1.025} style={styles.card}>
                            <h3 style={styles.heading}>Our Mission</h3>
                            <ul style={styles.list}>
                                {MISSION_ITEMS.map((item, i) => (
                                    <li key={i} style={styles.listItem}>
                                        <span style={{ position: 'absolute', left: 0, color: 'var(--color-secondary)', fontWeight: 'bold' }}>•</span>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </TiltCard3D>
                    </Reveal3D>
                </div>
            </div>
        </section>
    );
};

export default VisionMission;
