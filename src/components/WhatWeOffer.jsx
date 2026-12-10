import React from 'react';
import { motion } from 'framer-motion';
import { Reveal3D, TiltCard3D } from './Motion3D';

const OFFERING_GROUPS = [
    {
        title: 'Courses & Teaching',
        items: [
            'Noorani Qaida',
            'Quran Reading with Tajweed',
            'Quran Memorization (Hifz)',
            'Basic Islamic Beliefs (Aqeedah)',
            'Islamic Manners and Etiquettes',
            'Moral Stories from Islamic History',
        ],
    },
    {
        title: 'Student Development',
        items: [
            'Spiritual growth',
            'Moral discipline',
            'Respectful behavior',
            'Cleanliness and punctuality',
            'Confidence in recitation',
        ],
    },
    {
        title: 'Welfare Activities',
        items: [
            'Free education for needy students',
            'Distribution of books',
            'Food and ration drives',
            'Support for orphans',
            'Community awareness programs',
        ],
    },
];

const SectionBlock = ({ title, items, groupIndex }) => (
    <Reveal3D delay={groupIndex * 0.08} style={{ marginBottom: '44px' }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '18px', color: 'var(--color-primary-light)' }}>{title}</h3>
        <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', listStyle: 'none' }}>
            {items.map((item, i) => (
                <motion.li
                    key={item}
                    initial={{ opacity: 0, y: 20, rotateX: 10 }}
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: i * 0.05 }}
                    whileHover={{
                        y: -6,
                        scale: 1.025,
                        rotateX: 4,
                        boxShadow: '0 14px 28px rgba(26, 77, 46, 0.12)',
                    }}
                    style={{
                        padding: '16px 18px',
                        backgroundColor: '#fff',
                        borderLeft: '4px solid var(--color-secondary)',
                        borderRadius: '0 12px 12px 0',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
                        transformPerspective: 800,
                        cursor: 'default',
                    }}
                >
                    {item}
                </motion.li>
            ))}
        </ul>
    </Reveal3D>
);

const WhatWeOffer = () => {
    return (
        <section className="section" style={{ backgroundColor: '#fff', perspective: '1000px' }}>
            <div className="container">
                <Reveal3D>
                    <h2 className="text-center" style={{ fontSize: '2.5rem', marginBottom: '50px' }}>What We Offer</h2>
                </Reveal3D>

                {OFFERING_GROUPS.map((group, idx) => (
                    <SectionBlock
                        key={group.title}
                        title={group.title}
                        items={group.items}
                        groupIndex={idx}
                    />
                ))}

                <Reveal3D delay={0.15} style={{ marginTop: '60px' }}>
                    <TiltCard3D
                        maxTilt={5}
                        scaleOnHover={1.01}
                        style={{
                            padding: '34px',
                            backgroundColor: 'var(--color-background)',
                            borderRadius: '18px',
                            border: '1px solid rgba(212, 175, 55, 0.25)',
                            boxShadow: '0 16px 35px rgba(26, 77, 46, 0.06)',
                        }}
                    >
                        <h3 style={{ fontSize: '1.6rem', marginBottom: '16px', color: 'var(--color-primary)', transform: 'translateZ(24px)' }}>
                            Our Teachers
                        </h3>
                        <p style={{ fontSize: '1.1rem', color: 'var(--color-text-light)', transform: 'translateZ(16px)' }}>
                            Our teachers are well-qualified, dedicated, and trained in Islamic education.
                            They include experienced Quran teachers, Hifz instructors, and Islamic studies scholars
                            who guide students with patience, care, and sincerity.
                        </p>
                    </TiltCard3D>
                </Reveal3D>
            </div>
        </section>
    );
};

export default WhatWeOffer;
