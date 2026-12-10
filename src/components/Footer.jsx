import React from 'react';
import { motion } from 'framer-motion';
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { Reveal3D } from './Motion3D';

const SOCIALS = [
    { Icon: Facebook, label: 'Facebook' },
    { Icon: Instagram, label: 'Instagram' },
    { Icon: Youtube, label: 'YouTube' },
];

const Footer = () => {
    return (
        <footer style={{ backgroundColor: '#111', color: '#fff', paddingTop: '60px', paddingBottom: '24px' }}>
            <div className="container">
                <Reveal3D>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '40px', marginBottom: '40px' }}>
                        {/* Contact Info */}
                        <div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '20px', color: 'var(--color-secondary)' }}>Contact Us</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <MapPin size={18} color="var(--color-secondary)" />
                                    <span>[Add Address Here]</span>
                                </div>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <Phone size={18} color="var(--color-secondary)" />
                                    <span>[Add Contact Number]</span>
                                </div>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <Mail size={18} color="var(--color-secondary)" />
                                    <span>[Add Email Address]</span>
                                </div>
                            </div>
                        </div>

                        {/* Socials */}
                        <div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '20px', color: 'var(--color-secondary)' }}>Follow Us</h3>
                            <div style={{ display: 'flex', gap: '15px' }}>
                                {SOCIALS.map(({ Icon, label }) => (
                                    <motion.a
                                        key={label}
                                        href="#contact"
                                        aria-label={label}
                                        whileHover={{ scale: 1.15, y: -3, backgroundColor: 'var(--color-secondary)' }}
                                        whileTap={{ scale: 0.95 }}
                                        transition={{ type: 'spring', stiffness: 350, damping: 18 }}
                                        style={{
                                            backgroundColor: 'rgba(255,255,255,0.1)',
                                            padding: '11px',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Icon size={20} color="#fff" />
                                    </motion.a>
                                ))}
                            </div>
                        </div>
                    </div>
                </Reveal3D>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
                    <p style={{ fontSize: '0.9rem', color: '#888' }}>© Ma'arif Ul Uloom. All Rights Reserved.</p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ textAlign: 'right', fontSize: '0.85rem', color: '#888', display: 'flex', flexDirection: 'column' }}>
                            <span>Designed &amp; Developed by <strong style={{ color: '#fff' }}>Rehan Khan</strong></span>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <a href="tel:+919689096165" style={{ color: 'var(--color-primary-light)' }}>+91 9689096165</a>
                                <span>|</span>
                                <a href="mailto:rehankhan121102@gmail.com" style={{ color: 'var(--color-primary-light)' }}>Email</a>
                            </div>
                        </div>
                        <motion.div
                            whileHover={{ scale: 1.12, rotate: 4 }}
                            style={{ width: '45px', height: '45px', borderRadius: '50%', overflow: 'hidden', border: '2px solid #333' }}
                        >
                            <img src="/team/Developer.jpeg" alt="Rehan Khan" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </motion.div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
