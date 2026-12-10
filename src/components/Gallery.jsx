import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    ChevronLeft,
    ChevronRight,
    Play,
    Maximize2,
    Upload,
    Lock,
    LogOut,
    Trash2,
    Image as ImageIcon,
    Video as VideoIcon,
    Loader2,
} from 'lucide-react';
import { Reveal3D, TiltCard3D } from './Motion3D';
import { supabase, isSupabaseConfigured, GALLERY_BUCKET } from '../lib/supabase';

const STATIC_PHOTOS = [
    { id: 'static-1', src: '/gallery/Exam Class Diniyat awwal 1.jpeg', alt: 'Exam Class Diniyat Awwal 1', isStatic: true },
    { id: 'static-2', src: '/gallery/Exam Class Diniyat Duwwam 1.jpeg', alt: 'Exam Class Diniyat Duwwam 1', isStatic: true },
    { id: 'static-3', src: '/gallery/exam class hifz 1.jpeg', alt: 'Exam Class Hifz 1', isStatic: true },
    { id: 'static-4', src: '/gallery/event1.jpeg', alt: 'Madarsa Event 1', isStatic: true },
    { id: 'static-5', src: '/gallery/event2.jpeg', alt: 'Madarsa Event 2', isStatic: true },
    { id: 'static-6', src: '/gallery/event3.jpeg', alt: 'Madarsa Event 3', isStatic: true },
    { id: 'static-7', src: '/gallery/event 4.jpeg', alt: 'Madarsa Event 4', isStatic: true },
    { id: 'static-8', src: '/gallery/event 5.jpeg', alt: 'Madarsa Event 5', isStatic: true },
    { id: 'static-9', src: '/gallery/event 6.jpeg', alt: 'Madarsa Event 6', isStatic: true },
    { id: 'static-10', src: '/gallery/Exam Class Diniyat awwal 2.jpeg', alt: 'Exam Class Diniyat Awwal 2', isStatic: true },
    { id: 'static-11', src: '/gallery/Exam Class Diniyat Duwwam 2.jpeg', alt: 'Exam Class Diniyat Duwwam 2', isStatic: true },
    { id: 'static-12', src: '/gallery/exam class hifz 2.jpeg', alt: 'Exam Class Hifz 2', isStatic: true },
];

const PLACEHOLDER_VIDEOS = [
    { id: 'sample-1', title: 'Quran Recitation Sample 1', src: null, isStatic: true },
    { id: 'sample-2', title: 'Quran Recitation Sample 2', src: null, isStatic: true },
    { id: 'sample-3', title: 'Quran Recitation Sample 3', src: null, isStatic: true },
];

const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB

const Gallery = () => {
    const [remoteItems, setRemoteItems] = useState([]);
    const [loadingItems, setLoadingItems] = useState(false);

    // Lightbox & Video modals
    const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(null);
    const [selectedVideo, setSelectedVideo] = useState(null);

    // Admin auth & upload state
    const [session, setSession] = useState(null);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState('');

    // Upload form state
    const [showUploadPanel, setShowUploadPanel] = useState(false);
    const [uploadType, setUploadType] = useState('photo');
    const [uploadTitle, setUploadTitle] = useState('');
    const [uploadFile, setUploadFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState({ type: '', message: '' });

    const fetchRemoteGallery = useCallback(async () => {
        if (!isSupabaseConfigured || !supabase) return;
        setLoadingItems(true);
        const { data, error } = await supabase
            .from('gallery_items')
            .select('id, title, type, file_url, storage_path, created_at')
            .order('created_at', { ascending: false });

        if (!error && Array.isArray(data)) {
            setRemoteItems(data);
        }
        setLoadingItems(false);
    }, []);

    useEffect(() => {
        fetchRemoteGallery();
        if (!isSupabaseConfigured || !supabase) return;

        supabase.auth.getSession().then(({ data }) => {
            setSession(data?.session ?? null);
        });

        const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
            setSession(nextSession ?? null);
        });

        return () => {
            authListener?.subscription?.unsubscribe();
        };
    }, [fetchRemoteGallery]);

    const uploadedPhotos = remoteItems
        .filter((item) => item.type === 'photo')
        .map((item) => ({
            id: item.id,
            src: item.file_url,
            alt: item.title,
            storagePath: item.storage_path,
            isStatic: false,
        }));

    const uploadedVideos = remoteItems
        .filter((item) => item.type === 'video')
        .map((item) => ({
            id: item.id,
            title: item.title,
            src: item.file_url,
            storagePath: item.storage_path,
            isStatic: false,
        }));

    const allPhotos = [...uploadedPhotos, ...STATIC_PHOTOS];
    const allVideos = uploadedVideos.length > 0 ? [...uploadedVideos, ...PLACEHOLDER_VIDEOS] : PLACEHOLDER_VIDEOS;
    const activePhoto = selectedPhotoIndex !== null ? allPhotos[selectedPhotoIndex] : null;

    const showPrev = (e) => {
        e.stopPropagation();
        setSelectedPhotoIndex((prev) => (prev === 0 ? allPhotos.length - 1 : prev - 1));
    };

    const showNext = (e) => {
        e.stopPropagation();
        setSelectedPhotoIndex((prev) => (prev === allPhotos.length - 1 ? 0 : prev + 1));
    };

    useEffect(() => {
        if (selectedPhotoIndex === null && selectedVideo === null && !showLoginModal) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setSelectedPhotoIndex(null);
                setSelectedVideo(null);
                setShowLoginModal(false);
            } else if (selectedPhotoIndex !== null && e.key === 'ArrowLeft') {
                setSelectedPhotoIndex((prev) => (prev === 0 ? allPhotos.length - 1 : prev - 1));
            } else if (selectedPhotoIndex !== null && e.key === 'ArrowRight') {
                setSelectedPhotoIndex((prev) => (prev === allPhotos.length - 1 ? 0 : prev + 1));
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedPhotoIndex, selectedVideo, showLoginModal, allPhotos.length]);

    const handleAdminButtonClick = () => {
        if (session) {
            setShowUploadPanel((prev) => !prev);
        } else {
            setAuthError('');
            setShowLoginModal(true);
        }
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        if (!isSupabaseConfigured || !supabase) return;
        setAuthLoading(true);
        setAuthError('');

        const { error } = await supabase.auth.signInWithPassword({
            email: loginEmail.trim(),
            password: loginPassword,
        });

        setAuthLoading(false);
        if (error) {
            setAuthError(error.message);
            return;
        }
        setLoginPassword('');
        setShowLoginModal(false);
        setShowUploadPanel(true);
    };

    const handleSignOut = async () => {
        if (!supabase) return;
        await supabase.auth.signOut();
        setShowUploadPanel(false);
    };

    const handleUploadSubmit = async (e) => {
        e.preventDefault();
        if (!supabase || !session) return;

        if (!uploadFile) {
            setUploadStatus({ type: 'error', message: 'Please choose a photo or video file first.' });
            return;
        }
        if (uploadFile.size > MAX_FILE_BYTES) {
            setUploadStatus({ type: 'error', message: 'File size must be 50 MB or smaller.' });
            return;
        }

        const cleanTitle = uploadTitle.trim() || uploadFile.name.replace(/\.[^/.]+$/, '');
        const safeName = uploadFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storagePath = `${uploadType}s/${Date.now()}-${safeName}`;

        setUploading(true);
        setUploadStatus({ type: '', message: '' });

        const { error: uploadErr } = await supabase.storage
            .from(GALLERY_BUCKET)
            .upload(storagePath, uploadFile, {
                cacheControl: '3600',
                upsert: false,
            });

        if (uploadErr) {
            setUploading(false);
            setUploadStatus({ type: 'error', message: uploadErr.message });
            return;
        }

        const { data: urlData } = supabase.storage.from(GALLERY_BUCKET).getPublicUrl(storagePath);
        const publicUrl = urlData?.publicUrl;

        const { error: dbErr } = await supabase.from('gallery_items').insert([
            {
                title: cleanTitle,
                type: uploadType,
                file_url: publicUrl,
                storage_path: storagePath,
            },
        ]);

        if (dbErr) {
            await supabase.storage.from(GALLERY_BUCKET).remove([storagePath]);
            setUploading(false);
            setUploadStatus({ type: 'error', message: dbErr.message });
            return;
        }

        setUploadTitle('');
        setUploadFile(null);
        e.target.reset();
        setUploading(false);
        setUploadStatus({
            type: 'success',
            message: `${uploadType === 'photo' ? 'Photo' : 'Video'} uploaded and published to the live gallery.`,
        });
        await fetchRemoteGallery();
    };

    const handleDeleteItem = async (e, item) => {
        e.stopPropagation();
        if (!supabase || !session || item.isStatic) return;

        const { error: dbErr } = await supabase.from('gallery_items').delete().eq('id', item.id);
        if (dbErr) {
            setUploadStatus({ type: 'error', message: dbErr.message });
            return;
        }

        if (item.storagePath) {
            await supabase.storage.from(GALLERY_BUCKET).remove([item.storagePath]);
        }
        await fetchRemoteGallery();
    };

    return (
        <section className="section" style={{ backgroundColor: 'var(--color-background)', perspective: '1200px' }}>
            <div className="container">
                <Reveal3D>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '16px',
                            marginBottom: '34px',
                        }}
                    >
                        <h2 style={{ fontSize: '2.5rem', margin: 0 }}>Gallery</h2>

                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={handleAdminButtonClick}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    backgroundColor: session ? 'var(--color-primary)' : '#fff',
                                    color: session ? '#fff' : 'var(--color-primary)',
                                    border: '1px solid var(--color-primary)',
                                    padding: '10px 18px',
                                    borderRadius: '50px',
                                    fontWeight: '600',
                                    fontSize: '0.9rem',
                                    boxShadow: '0 4px 12px rgba(26, 77, 46, 0.1)',
                                }}
                            >
                                {session ? <Upload size={16} /> : <Lock size={16} />}
                                {session ? (showUploadPanel ? 'Hide Uploader' : 'Upload Photo / Video') : 'Admin Upload'}
                            </motion.button>

                            {session && (
                                <motion.button
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={handleSignOut}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        backgroundColor: '#eee',
                                        color: '#333',
                                        padding: '10px 16px',
                                        borderRadius: '50px',
                                        fontWeight: '600',
                                        fontSize: '0.88rem',
                                    }}
                                >
                                    <LogOut size={15} />
                                    Sign Out
                                </motion.button>
                            )}
                        </div>
                    </div>
                </Reveal3D>

                {/* Admin Upload Panel */}
                <AnimatePresence>
                    {session && showUploadPanel && (
                        <motion.form
                            onSubmit={handleUploadSubmit}
                            initial={{ opacity: 0, y: -12, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -12, scale: 0.98 }}
                            style={{
                                backgroundColor: '#fff',
                                borderRadius: '16px',
                                padding: '24px',
                                marginBottom: '36px',
                                boxShadow: '0 14px 32px rgba(26, 77, 46, 0.1)',
                                border: '1px solid rgba(212, 175, 55, 0.35)',
                            }}
                        >
                            <h3 style={{ fontSize: '1.35rem', marginBottom: '16px' }}>
                                Add Media to Live Gallery
                            </h3>

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                    gap: '16px',
                                    alignItems: 'end',
                                }}
                            >
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '8px' }}>
                                        Media Type
                                    </label>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {[
                                            { id: 'photo', label: 'Photo', Icon: ImageIcon },
                                            { id: 'video', label: 'Video', Icon: VideoIcon },
                                        ].map(({ id, label, Icon }) => {
                                            const active = uploadType === id;
                                            return (
                                                <button
                                                    key={id}
                                                    type="button"
                                                    onClick={() => {
                                                        setUploadType(id);
                                                        setUploadFile(null);
                                                    }}
                                                    style={{
                                                        flex: 1,
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '6px',
                                                        padding: '10px 14px',
                                                        borderRadius: '10px',
                                                        backgroundColor: active ? 'var(--color-primary)' : '#f3f4f6',
                                                        color: active ? '#fff' : '#333',
                                                        fontWeight: '600',
                                                    }}
                                                >
                                                    <Icon size={16} />
                                                    {label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '8px' }}>
                                        Title / Caption
                                    </label>
                                    <input
                                        type="text"
                                        placeholder={uploadType === 'photo' ? 'e.g. Annual Prize Distribution' : 'e.g. Surah Mulk Recitation'}
                                        value={uploadTitle}
                                        onChange={(e) => setUploadTitle(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '10px 14px',
                                            borderRadius: '10px',
                                            border: '1px solid #d1d5db',
                                            fontSize: '0.95rem',
                                        }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '8px' }}>
                                        Select {uploadType === 'photo' ? 'Image' : 'Video (MP4/WebM, max 50 MB)'}
                                    </label>
                                    <input
                                        type="file"
                                        accept={uploadType === 'photo' ? 'image/*' : 'video/mp4,video/webm,video/quicktime'}
                                        onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                                        style={{ width: '100%', fontSize: '0.9rem' }}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={uploading}
                                    style={{
                                        backgroundColor: 'var(--color-secondary)',
                                        color: '#fff',
                                        padding: '12px 22px',
                                        borderRadius: '10px',
                                        fontWeight: '700',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        opacity: uploading ? 0.7 : 1,
                                    }}
                                >
                                    {uploading ? <Loader2 size={18} className="spin-icon" /> : <Upload size={18} />}
                                    {uploading ? 'Uploading...' : 'Publish'}
                                </button>
                            </div>

                            {uploadStatus.message && (
                                <p
                                    style={{
                                        marginTop: '14px',
                                        fontSize: '0.92rem',
                                        fontWeight: '500',
                                        color: uploadStatus.type === 'error' ? '#b91c1c' : 'var(--color-primary)',
                                    }}
                                >
                                    {uploadStatus.message}
                                </p>
                            )}
                        </motion.form>
                    )}
                </AnimatePresence>

                {/* Photos */}
                <Reveal3D delay={0.05}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                        <h3 style={{ color: 'var(--color-primary-light)', margin: 0 }}>Photos</h3>
                        {loadingItems && <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>Syncing live gallery...</span>}
                    </div>
                </Reveal3D>
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
                        gap: '22px',
                        marginBottom: '60px',
                    }}
                >
                    {allPhotos.map((photo, index) => (
                        <Reveal3D key={photo.id} delay={(index % 4) * 0.06}>
                            <TiltCard3D
                                maxTilt={10}
                                scaleOnHover={1.03}
                                onClick={() => setSelectedPhotoIndex(index)}
                                className="gallery-item"
                                style={{
                                    aspectRatio: '16/9',
                                    backgroundColor: '#ddd',
                                    borderRadius: '14px',
                                    overflow: 'hidden',
                                    cursor: 'pointer',
                                    boxShadow: '0 14px 30px rgba(0,0,0,0.1)',
                                    border: '1px solid rgba(212, 175, 55, 0.25)',
                                }}
                            >
                                <img
                                    src={photo.src}
                                    alt={photo.alt}
                                    loading="lazy"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.45s ease' }}
                                    className="gallery-img"
                                />
                                {session && !photo.isStatic && (
                                    <button
                                        type="button"
                                        aria-label={`Delete ${photo.alt}`}
                                        onClick={(e) => handleDeleteItem(e, photo)}
                                        style={{
                                            position: 'absolute',
                                            top: '10px',
                                            left: '10px',
                                            backgroundColor: 'rgba(185, 28, 28, 0.88)',
                                            color: '#fff',
                                            width: '32px',
                                            height: '32px',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            zIndex: 4,
                                        }}
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                )}
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: '10px',
                                        right: '10px',
                                        background: 'rgba(26, 77, 46, 0.78)',
                                        color: '#fff',
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        opacity: 0,
                                        transition: 'opacity 0.3s ease',
                                        zIndex: 2,
                                    }}
                                    className="zoom-badge"
                                >
                                    <Maximize2 size={15} />
                                </div>
                                <div
                                    style={{
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        background: 'linear-gradient(transparent, rgba(0,0,0,0.78))',
                                        color: '#fff',
                                        padding: '22px 12px 10px',
                                        fontSize: '0.85rem',
                                        fontWeight: '500',
                                        transform: 'translateY(100%)',
                                        transition: 'transform 0.3s ease',
                                        zIndex: 2,
                                    }}
                                    className="caption"
                                >
                                    {photo.alt}
                                </div>
                            </TiltCard3D>
                        </Reveal3D>
                    ))}
                </div>

                {/* Videos */}
                <Reveal3D>
                    <h3 style={{ marginBottom: '20px', color: 'var(--color-primary-light)' }}>Videos</h3>
                </Reveal3D>
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '28px',
                    }}
                >
                    {allVideos.map((vid, idx) => (
                        <Reveal3D key={vid.id} delay={idx * 0.08}>
                            <TiltCard3D
                                maxTilt={8}
                                scaleOnHover={1.03}
                                onClick={() => setSelectedVideo(vid)}
                                style={{
                                    backgroundColor: '#fff',
                                    padding: '16px',
                                    borderRadius: '14px',
                                    boxShadow: '0 12px 28px rgba(0,0,0,0.07)',
                                    cursor: 'pointer',
                                    border: '1px solid rgba(212, 175, 55, 0.2)',
                                }}
                            >
                                <div
                                    style={{
                                        aspectRatio: '16/9',
                                        background: 'linear-gradient(135deg, #1A4D2E, #0F2E1B)',
                                        borderRadius: '10px',
                                        marginBottom: '12px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '10px',
                                        color: '#fff',
                                        position: 'relative',
                                        overflow: 'hidden',
                                    }}
                                >
                                    {vid.src && (
                                        <video
                                            src={vid.src}
                                            muted
                                            preload="metadata"
                                            style={{
                                                position: 'absolute',
                                                inset: 0,
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                                opacity: 0.45,
                                            }}
                                        />
                                    )}
                                    {session && !vid.isStatic && (
                                        <button
                                            type="button"
                                            aria-label={`Delete ${vid.title}`}
                                            onClick={(e) => handleDeleteItem(e, vid)}
                                            style={{
                                                position: 'absolute',
                                                top: '10px',
                                                left: '10px',
                                                backgroundColor: 'rgba(185, 28, 28, 0.9)',
                                                color: '#fff',
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '50%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                zIndex: 4,
                                            }}
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    )}
                                    <div
                                        style={{
                                            width: '52px',
                                            height: '52px',
                                            borderRadius: '50%',
                                            backgroundColor: 'var(--color-secondary)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 6px 20px rgba(212, 175, 55, 0.45)',
                                            position: 'relative',
                                            zIndex: 2,
                                        }}
                                    >
                                        <Play size={22} fill="#fff" color="#fff" />
                                    </div>
                                    <span style={{ fontSize: '0.85rem', opacity: 0.9, position: 'relative', zIndex: 2 }}>
                                        {vid.src ? 'Watch Video' : 'Play Video'}
                                    </span>
                                </div>
                                <h4 style={{ fontSize: '1.05rem', transform: 'translateZ(15px)' }}>{vid.title}</h4>
                            </TiltCard3D>
                        </Reveal3D>
                    ))}
                </div>
            </div>

            {/* 3D Photo Lightbox Modal */}
            <AnimatePresence>
                {activePhoto && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedPhotoIndex(null)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(10, 20, 14, 0.88)',
                            backdropFilter: 'blur(8px)',
                            zIndex: 2000,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px',
                        }}
                    >
                        <button
                            onClick={() => setSelectedPhotoIndex(null)}
                            aria-label="Close photo preview"
                            style={{
                                position: 'absolute',
                                top: '20px',
                                right: '20px',
                                backgroundColor: 'rgba(255,255,255,0.15)',
                                color: '#fff',
                                width: '44px',
                                height: '44px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <X size={24} />
                        </button>

                        <button
                            onClick={showPrev}
                            aria-label="Previous photo"
                            style={{
                                position: 'absolute',
                                left: '16px',
                                backgroundColor: 'rgba(255,255,255,0.15)',
                                color: '#fff',
                                width: '44px',
                                height: '44px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 2,
                            }}
                        >
                            <ChevronLeft size={26} />
                        </button>

                        <motion.div
                            key={activePhoto.id}
                            initial={{ opacity: 0, scale: 0.86, rotateX: 12 }}
                            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                            exit={{ opacity: 0, scale: 0.9, rotateX: -8 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                maxWidth: '900px',
                                width: '100%',
                                textAlign: 'center',
                                transformPerspective: 1000,
                            }}
                        >
                            <img
                                src={activePhoto.src}
                                alt={activePhoto.alt}
                                style={{
                                    maxHeight: '78vh',
                                    maxWidth: '100%',
                                    borderRadius: '14px',
                                    boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
                                    border: '2px solid rgba(212, 175, 55, 0.45)',
                                }}
                            />
                            <p style={{ color: '#fff', marginTop: '14px', fontSize: '1rem' }}>
                                {activePhoto.alt} ({selectedPhotoIndex + 1} / {allPhotos.length})
                            </p>
                        </motion.div>

                        <button
                            onClick={showNext}
                            aria-label="Next photo"
                            style={{
                                position: 'absolute',
                                right: '16px',
                                backgroundColor: 'rgba(255,255,255,0.15)',
                                color: '#fff',
                                width: '44px',
                                height: '44px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 2,
                            }}
                        >
                            <ChevronRight size={26} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Video Player Modal */}
            <AnimatePresence>
                {selectedVideo && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedVideo(null)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(10, 20, 14, 0.88)',
                            backdropFilter: 'blur(8px)',
                            zIndex: 2000,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '20px',
                        }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.88, rotateX: 12 }}
                            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                backgroundColor: '#fff',
                                borderRadius: '18px',
                                padding: '28px',
                                maxWidth: selectedVideo.src ? '820px' : '460px',
                                width: '100%',
                                textAlign: 'center',
                                position: 'relative',
                                boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
                            }}
                        >
                            <button
                                onClick={() => setSelectedVideo(null)}
                                aria-label="Close video dialog"
                                style={{
                                    position: 'absolute',
                                    top: '14px',
                                    right: '14px',
                                    backgroundColor: '#f3f3f3',
                                    color: '#333',
                                    width: '34px',
                                    height: '34px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <X size={18} />
                            </button>
                            <h3 style={{ marginBottom: '16px', fontSize: '1.5rem' }}>{selectedVideo.title}</h3>
                            {selectedVideo.src ? (
                                <video
                                    src={selectedVideo.src}
                                    controls
                                    autoPlay
                                    style={{
                                        width: '100%',
                                        maxHeight: '70vh',
                                        borderRadius: '12px',
                                        backgroundColor: '#000',
                                    }}
                                />
                            ) : (
                                <>
                                    <p style={{ color: 'var(--color-text-light)', marginBottom: '20px' }}>
                                        Upload a real video using Admin Upload, and it will play directly here!
                                    </p>
                                    <button
                                        onClick={() => setSelectedVideo(null)}
                                        style={{
                                            backgroundColor: 'var(--color-primary)',
                                            color: '#fff',
                                            padding: '10px 26px',
                                            borderRadius: '50px',
                                            fontWeight: '600',
                                        }}
                                    >
                                        Close
                                    </button>
                                </>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Admin Login Modal */}
            <AnimatePresence>
                {showLoginModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowLoginModal(false)}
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
                            initial={{ opacity: 0, scale: 0.88, rotateX: 12 }}
                            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                backgroundColor: '#fff',
                                borderRadius: '18px',
                                padding: '32px',
                                maxWidth: '440px',
                                width: '100%',
                                position: 'relative',
                                boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
                            }}
                        >
                            <button
                                onClick={() => setShowLoginModal(false)}
                                aria-label="Close admin login dialog"
                                style={{
                                    position: 'absolute',
                                    top: '14px',
                                    right: '14px',
                                    backgroundColor: '#f3f3f3',
                                    color: '#333',
                                    width: '34px',
                                    height: '34px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <X size={18} />
                            </button>

                            <h3 style={{ fontSize: '1.6rem', marginBottom: '10px' }}>Admin Login</h3>

                            {!isSupabaseConfigured ? (
                                <div style={{ color: 'var(--color-text-light)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                                    <p style={{ marginBottom: '12px' }}>
                                        Supabase is not connected yet. To enable live uploads across all visitors:
                                    </p>
                                    <ol style={{ paddingLeft: '18px', marginBottom: '16px' }}>
                                        <li>Create a free project on Supabase.</li>
                                        <li>Run <code>supabase/schema.sql</code> in the SQL Editor.</li>
                                        <li>Create an Admin user in Authentication &rarr; Users.</li>
                                        <li>Add <code>VITE_SUPABASE_URL</code> &amp; <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> and restart dev server.</li>
                                    </ol>
                                </div>
                            ) : (
                                <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    <p style={{ color: 'var(--color-text-light)', fontSize: '0.92rem' }}>
                                        Sign in with your Madarsa admin account to upload or remove gallery photos &amp; videos.
                                    </p>
                                    <input
                                        type="email"
                                        required
                                        placeholder="Admin Email"
                                        value={loginEmail}
                                        onChange={(e) => setLoginEmail(e.target.value)}
                                        style={{
                                            padding: '12px 14px',
                                            borderRadius: '10px',
                                            border: '1px solid #d1d5db',
                                            fontSize: '0.95rem',
                                        }}
                                    />
                                    <input
                                        type="password"
                                        required
                                        placeholder="Password"
                                        value={loginPassword}
                                        onChange={(e) => setLoginPassword(e.target.value)}
                                        style={{
                                            padding: '12px 14px',
                                            borderRadius: '10px',
                                            border: '1px solid #d1d5db',
                                            fontSize: '0.95rem',
                                        }}
                                    />
                                    {authError && (
                                        <p style={{ color: '#b91c1c', fontSize: '0.88rem' }}>{authError}</p>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={authLoading}
                                        style={{
                                            backgroundColor: 'var(--color-primary)',
                                            color: '#fff',
                                            padding: '12px',
                                            borderRadius: '10px',
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                        }}
                                    >
                                        {authLoading ? 'Signing in...' : 'Sign In'}
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style>{`
                .gallery-item:hover .gallery-img { transform: scale(1.08); }
                .gallery-item:hover .caption { transform: translateY(0); }
                .gallery-item:hover .zoom-badge { opacity: 1 !important; }
                .spin-icon { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </section>
    );
};

export default Gallery;
