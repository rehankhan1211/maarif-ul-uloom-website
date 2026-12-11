import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'Home', href: '#home' },
        { name: 'About', href: '#about' },
        { name: 'Vision', href: '#vision' },
        { name: 'Offerings', href: '#offer' },
        { name: 'Gallery', href: '#gallery' },
        { name: 'Donate', href: '#donate' },
        { name: 'Contact', href: '#contact' },
    ];

    const toggleMenu = () => setIsOpen((prev) => !prev);

    const styles = {
        header: {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            zIndex: 1000,
            transition: 'all 0.3s ease',
            backgroundColor: scrolled ? 'rgba(255, 255, 255, 0.94)' : 'transparent',
            boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.08)' : 'none',
            backdropFilter: scrolled ? 'blur(12px)' : 'none',
            padding: scrolled ? '14px 0' : '24px 0',
        },
        navContainer: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        logo: {
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            textDecoration: 'none',
            color: scrolled ? 'var(--color-primary)' : 'var(--color-surface)',
        },
        logoText: {
            fontSize: '1.45rem',
            fontWeight: 'bold',
            fontFamily: 'var(--font-heading)',
        },
        desktopMenu: {
            display: 'flex',
            gap: '28px',
            listStyle: 'none',
        },
        link: {
            color: scrolled ? 'var(--color-text)' : 'var(--color-surface)',
            fontWeight: '500',
            fontSize: '0.95rem',
            position: 'relative',
            display: 'inline-block',
        },
        mobileMenu: {
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            backgroundColor: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(12px)',
            padding: '16px 20px',
            boxShadow: '0 15px 35px rgba(0,0,0,0.12)',
            transformOrigin: 'top center',
        },
        mobileLink: {
            display: 'block',
            padding: '14px 0',
            borderBottom: '1px solid #eee',
            color: 'var(--color-text)',
            textAlign: 'center',
            fontWeight: '500',
        },
    };

    return (
        <header style={styles.header}>
            <div className="container" style={styles.navContainer}>
                {/* Logo Section */}
                <motion.a
                    href="#home"
                    style={styles.logo}
                    whileHover={{ scale: 1.03 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                >
                    <img
                        src="/logos/madarsa-logo.jpeg"
                        alt="Jamia Islamiya Ma'arif Ul Uloom Logo"
                        style={{
                            height: '52px',
                            width: '52px',
                            objectFit: 'contain',
                            backgroundColor: '#fff',
                            padding: '3px',
                            borderRadius: '12px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                            border: '2px solid rgba(212, 175, 55, 0.75)'
                        }}
                    />
                    <div className="logo-details">
                        <span style={styles.logoText}>Ma'arif Ul Uloom</span>
                    </div>
                </motion.a>

                {/* Desktop Menu */}
                <nav className="desktop-menu">
                    <ul style={styles.desktopMenu}>
                        {navLinks.map((link) => (
                            <motion.li
                                key={link.name}
                                whileHover={{ y: -2 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                            >
                                <a href={link.href} style={styles.link} className="nav-link">
                                    {link.name}
                                </a>
                            </motion.li>
                        ))}
                    </ul>
                </nav>

                {/* Right Logos (Urdu & Welfare) */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginLeft: '24px' }} className="right-logos">
                    <motion.img
                        src="/logos/urdu-logo.jpeg"
                        alt="Jamia Islamiya Miraj Ul Banat Urdu Logo"
                        whileHover={{ scale: 1.08, rotateY: 12 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                        style={{
                            height: '56px',
                            width: 'auto',
                            objectFit: 'contain',
                            backgroundColor: '#fff',
                            padding: '3px',
                            borderRadius: '10px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
                        }}
                    />
                    <motion.img
                        src="/logos/welfare-logo.jpeg"
                        alt="Madani Education & Social Welfare Society Logo"
                        whileHover={{ scale: 1.08, rotateY: -12 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                        style={{
                            height: '56px',
                            width: 'auto',
                            objectFit: 'contain',
                            backgroundColor: '#fff',
                            padding: '3px',
                            borderRadius: '10px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
                        }}
                    />
                </div>

                {/* Mobile Toggle */}
                <button
                    className="mobile-toggle"
                    onClick={toggleMenu}
                    aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={isOpen}
                    style={{ display: 'none', background: 'none', padding: '6px' }}
                >
                    {isOpen ? <X size={26} /> : <Menu size={26} />}
                </button>

                {/* Animated Mobile Menu Dropdown */}
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            style={styles.mobileMenu}
                            initial={{ opacity: 0, rotateX: -15, y: -10 }}
                            animate={{ opacity: 1, rotateX: 0, y: 0 }}
                            exit={{ opacity: 0, rotateX: -15, y: -10 }}
                            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        >
                            {navLinks.map((link) => (
                                <a
                                    key={link.name}
                                    href={link.href}
                                    style={styles.mobileLink}
                                    onClick={() => setIsOpen(false)}
                                >
                                    {link.name}
                                </a>
                            ))}
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', paddingTop: '14px' }}>
                                <img
                                    src="/logos/urdu-logo.jpeg"
                                    alt="Jamia Islamiya Miraj Ul Banat Urdu Logo"
                                    style={{ height: '50px', width: 'auto', objectFit: 'contain', backgroundColor: '#fff', padding: '2px', borderRadius: '8px' }}
                                />
                                <img
                                    src="/logos/welfare-logo.jpeg"
                                    alt="Madani Education & Social Welfare Society Logo"
                                    style={{ height: '50px', width: 'auto', objectFit: 'contain', backgroundColor: '#fff', padding: '2px', borderRadius: '8px' }}
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <style>{`
                @media (max-width: 900px) {
                    .desktop-menu { display: none !important; }
                    .right-logos { display: none !important; }
                    .mobile-toggle { display: block !important; color: ${scrolled ? 'var(--color-primary)' : '#fff'} !important; }
                }
                .nav-link::after {
                    content: '';
                    position: absolute;
                    left: 0;
                    bottom: -4px;
                    width: 100%;
                    height: 2px;
                    background: var(--color-secondary);
                    transform: scaleX(0);
                    transform-origin: center;
                    transition: transform 0.25s ease;
                }
                .nav-link:hover { color: var(--color-secondary) !important; }
                .nav-link:hover::after { transform: scaleX(1); }
            `}</style>
        </header>
    );
};

export default Navbar;
