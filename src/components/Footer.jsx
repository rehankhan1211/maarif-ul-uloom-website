import React from 'react';
import { motion } from 'framer-motion';
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin, ExternalLink } from 'lucide-react';
import { Reveal3D } from './Motion3D';

const XIcon = ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
);

const SOCIALS = [
    {
        Icon: Instagram,
        label: 'Instagram @jimums',
        href: 'https://www.instagram.com/jimums?bqrl=cjVjMmpvN2lsZm02',
    },
    {
        Icon: Instagram,
        label: 'Instagram @myounusbukhari',
        href: 'https://www.instagram.com/myounusbukhari?fqnt=OG5nbmtrMXdkZGIy',
    },
    {
        Icon: Instagram,
        label: 'Instagram @madani_education_society',
        href: 'https://www.instagram.com/madani_education_society?lqvp=MTJ2ZHc4dzIzb3Zjcg==',
    },
    {
        Icon: Facebook,
        label: 'Facebook',
        href: 'https://www.facebook.com/share/1FNDpu4jzY/',
    },
    {
        Icon: Youtube,
        label: 'YouTube @jimums',
        href: 'https://youtube.com/@jimums?si=1zU4-6Dx5PONNG-3',
    },
    {
        Icon: XIcon,
        label: 'X @jimumsOfficial',
        href: 'https://x.com/jimumsOfficial',
    },
];

const Footer = () => {
    return (
        <footer style={{ backgroundColor: '#111', color: '#fff', paddingTop: '60px', paddingBottom: '24px' }}>
            <div className="container">
                <Reveal3D>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '40px', marginBottom: '40px' }}>
                        {/* Contact Info */}
                        <div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '20px', color: 'var(--color-secondary)' }}>Contact Us</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.95rem' }}>
                                {/* Leadership Contacts */}
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                    <Phone size={18} color="var(--color-secondary)" style={{ marginTop: '3px', flexShrink: 0 }} />
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        <div>
                                            <div style={{ fontWeight: '600', color: '#fff' }}>
                                                Maolana Syed Younus Sahab Bukhari Ishaati
                                            </div>
                                            <div style={{ fontSize: '0.84rem', color: '#aaa', marginBottom: '4px' }}>
                                                Founder and President of Madani Education and Social Welfare Society
                                            </div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                <a href="tel:+919767466467" style={{ color: 'var(--color-secondary-light)' }}>+91 97674 66467</a>
                                                <span style={{ color: '#666' }}>/</span>
                                                <a href="tel:+918484844467" style={{ color: 'var(--color-secondary-light)' }}>+91 84848 44467</a>
                                            </div>
                                        </div>

                                        <div>
                                            <div style={{ fontWeight: '600', color: '#fff' }}>
                                                Mufti Syed Fazl e Mateen Bukhari Qasmi
                                            </div>
                                            <div style={{ fontSize: '0.84rem', color: '#aaa', marginBottom: '4px' }}>
                                                Vice President of Madani Education and Social Welfare Society
                                            </div>
                                            <a href="tel:+917350747743" style={{ color: 'var(--color-secondary-light)' }}>+91 73507 47743</a>
                                        </div>
                                    </div>
                                </div>

                                {/* Emails */}
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                    <Mail size={18} color="var(--color-secondary)" style={{ marginTop: '3px', flexShrink: 0 }} />
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <a href="mailto:madaniedusociety@gmail.com" style={{ color: '#e5e7eb' }}>
                                            madaniedusociety@gmail.com
                                        </a>
                                        <a href="mailto:jimumspusad@gmail.com" style={{ color: '#e5e7eb' }}>
                                            jimumspusad@gmail.com
                                        </a>
                                    </div>
                                </div>

                                {/* Location */}
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <MapPin size={18} color="var(--color-secondary)" style={{ flexShrink: 0 }} />
                                    <a
                                        href="https://maps.app.goo.gl/pCSWm6eQ1R9kjBf2A?g_st=aw"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            color: 'var(--color-secondary-light)',
                                            fontWeight: '500',
                                        }}
                                    >
                                        <span>View Location on Google Maps</span>
                                        <ExternalLink size={14} />
                                    </a>
                                </div>
                            </div>
                        </div>

                        {/* Socials */}
                        <div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '20px', color: 'var(--color-secondary)' }}>Follow Us</h3>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                {SOCIALS.map(({ Icon, label, href }) => (
                                    <motion.a
                                        key={href}
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={label}
                                        whileHover={{ scale: 1.04, y: -2, backgroundColor: 'var(--color-secondary)', borderColor: 'var(--color-secondary)' }}
                                        whileTap={{ scale: 0.96 }}
                                        transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                                        style={{
                                            backgroundColor: 'rgba(255,255,255,0.08)',
                                            border: '1px solid rgba(255,255,255,0.14)',
                                            padding: '9px 14px',
                                            borderRadius: '50px',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            fontSize: '0.88rem',
                                            color: '#fff',
                                        }}
                                    >
                                        <Icon size={17} color="#fff" />
                                        <span>{label}</span>
                                        <ExternalLink size={12} style={{ opacity: 0.65 }} />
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
