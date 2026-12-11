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
    CheckSquare,
    Square,
    AlertTriangle,
    Images,
} from 'lucide-react';
import { Reveal3D, TiltCard3D } from './Motion3D';
import { supabase, isSupabaseConfigured, GALLERY_BUCKET } from '../lib/supabase';

const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB

const CardAdminControl = ({ session, item, selectionMode, isSelected, onToggleSelect, onRequestDelete, isVideo = false }) => {
    if (!session) return null;
    const label = item.title || item.alt;

    if (selectionMode) {
        return (
            <button
                type="button"
                aria-label={isSelected ? `Deselect ${label}` : `Select ${label}`}
                onClick={(e) => {
                    e.stopPropagation();
                    onToggleSelect(item.id);
                }}
                style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    backgroundColor: isSelected ? 'var(--color-secondary)' : 'rgba(0,0,0,0.65)',
                    color: '#fff',
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 5,
                }}
            >
                {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
            </button>
        );
    }

    return (
        <button
            type="button"
            aria-label={`Delete ${label}`}
            onClick={(e) => onRequestDelete(e, item)}
            style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                backgroundColor: isVideo ? 'rgba(185, 28, 28, 0.9)' : 'rgba(185, 28, 28, 0.88)',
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
    );
};

const Gallery = () => {
    const [remoteItems, setRemoteItems] = useState([]);
    const [loadingItems, setLoadingItems] = useState(false);

    // Lightbox, Video & Gallery view modals
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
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

    // Multi-select & confirmation dialog state
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [confirmDialog, setConfirmDialog] = useState(null);
    const [confirmBusy, setConfirmBusy] = useState(false);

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

    const allPhotos = remoteItems
        .filter((item) => item.type === 'photo')
        .map((item) => ({
            id: item.id,
            src: item.file_url,
            alt: item.title,
            title: item.title,
            storagePath: item.storage_path,
        }));

    const allVideos = remoteItems
        .filter((item) => item.type === 'video')
        .map((item) => ({
            id: item.id,
            title: item.title,
            src: item.file_url,
            storagePath: item.storage_path,
        }));

    const selectableItems = [...allPhotos, ...allVideos];
    const allSelected = selectableItems.length > 0 && selectedIds.length === selectableItems.length;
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
        if (selectedPhotoIndex === null && selectedVideo === null && !showLoginModal && !confirmDialog) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setSelectedPhotoIndex(null);
                setSelectedVideo(null);
                setShowLoginModal(false);
                if (!confirmBusy) setConfirmDialog(null);
            } else if (selectedPhotoIndex !== null && e.key === 'ArrowLeft') {
                setSelectedPhotoIndex((prev) => (prev === 0 ? allPhotos.length - 1 : prev - 1));
            } else if (selectedPhotoIndex !== null && e.key === 'ArrowRight') {
                setSelectedPhotoIndex((prev) => (prev === allPhotos.length - 1 ? 0 : prev + 1));
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedPhotoIndex, selectedVideo, showLoginModal, confirmDialog, confirmBusy, allPhotos.length]);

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

    const requestSignOut = () => {
        setConfirmDialog({
            type: 'signout',
            title: 'Confirm Sign Out',
            label: 'Admin session',
            confirmLabel: 'Yes, Sign Out',
            busyLabel: 'Signing Out...',
        });
    };

    const handleSignOut = async () => {
        if (!supabase) return;
        setConfirmBusy(true);
        await supabase.auth.signOut();
        setConfirmBusy(false);
        setShowUploadPanel(false);
        setSelectionMode(false);
        setSelectedIds([]);
        setConfirmDialog(null);
    };

    const toggleSelectionMode = () => {
        setSelectionMode((prev) => {
            if (prev) setSelectedIds([]);
            return !prev;
        });
    };

    const toggleItemSelection = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleToggleSelectAll = () => {
        if (allSelected) {
            setSelectedIds([]);
        } else {
            setSelectedIds(selectableItems.map((item) => item.id));
        }
    };

    const requestSingleDelete = (e, item) => {
        e.stopPropagation();
        if (!session) return;
        setConfirmDialog({
            type: 'delete',
            items: [item],
            title: 'Confirm Delete',
            label: `"${item.title || item.alt}"`,
            confirmLabel: 'Yes, Delete',
            busyLabel: 'Deleting...',
        });
    };

    const requestBulkDelete = () => {
        if (!session || selectedIds.length === 0) return;
        const itemsToDelete = selectableItems.filter((item) => selectedIds.includes(item.id));
        setConfirmDialog({
            type: 'delete',
            items: itemsToDelete,
            title: 'Confirm Delete',
            label: `${itemsToDelete.length} selected ${itemsToDelete.length === 1 ? 'item' : 'items'}`,
            confirmLabel: 'Yes, Delete',
            busyLabel: 'Deleting...',
        });
    };

    const handleConfirmAction = async () => {
        if (!confirmDialog) return;
        if (confirmDialog.type === 'signout') {
            await handleSignOut();
            return;
        }
        if (!supabase || !session || !confirmDialog.items?.length) return;
        setConfirmBusy(true);

        const ids = confirmDialog.items.map((item) => item.id);
        const paths = confirmDialog.items
            .map((item) => item.storagePath)
            .filter(Boolean);

        const { error: dbErr } = await supabase
            .from('gallery_items')
            .delete()
            .in('id', ids);

        if (dbErr) {
            setConfirmBusy(false);
            setConfirmDialog(null);
            setUploadStatus({ type: 'error', message: dbErr.message });
            return;
        }

        if (paths.length > 0) {
            await supabase.storage.from(GALLERY_BUCKET).remove(paths);
        }

        setConfirmBusy(false);
        setConfirmDialog(null);
        setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
        if (ids.length === selectableItems.length) {
            setSelectionMode(false);
        }
        setUploadStatus({
            type: 'success',
            message: `Deleted ${ids.length} ${ids.length === 1 ? 'item' : 'items'} successfully.`,
        });
        await fetchRemoteGallery();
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

    const handleCloseGallery = () => {
        setGalleryOpen(false);
        setShowUploadPanel(false);
        setSelectionMode(false);
        setSelectedIds([]);
    };

    return (
        <section className="section" style={{ backgroundColor: 'var(--color-background)', perspective: '1200px' }}>
            <div className="container">
                {!galleryOpen ? (
                    <Reveal3D>
                        <TiltCard3D
                            maxTilt={6}
                            scaleOnHover={1.015}
                            style={{
                                maxWidth: '720px',
                                margin: '0 auto',
                                backgroundColor: '#fff',
                                borderRadius: '22px',
                                padding: '48px 32px',
                                textAlign: 'center',
                                border: '1px solid rgba(212, 175, 55, 0.3)',
                                boxShadow: '0 20px 45px rgba(26, 77, 46, 0.08)',
                            }}
                        >
                            <div
                                style={{
                                    width: '64px',
                                    height: '64px',
                                    borderRadius: '18px',
                                    backgroundColor: 'rgba(26, 77, 46, 0.08)',
                                    color: 'var(--color-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 18px',
                                    transform: 'translateZ(24px)',
                                }}
                            >
                                <Images size={30} />
                            </div>
                            <h2 style={{ fontSize: '2.5rem', marginBottom: '12px', transform: 'translateZ(26px)' }}>
                                Gallery
                            </h2>
                            <p
                                style={{
                                    color: 'var(--color-text-light)',
                                    fontSize: '1.08rem',
                                    maxWidth: '520px',
                                    margin: '0 auto 22px',
                                    transform: 'translateZ(18px)',
                                }}
                            >
                                View photos and videos of madarsa classrooms, events, and Quran recitations.
                            </p>
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    gap: '10px',
                                    flexWrap: 'wrap',
                                    marginBottom: '26px',
                                    transform: 'translateZ(20px)',
                                }}
                            >
                                <span
                                    style={{
                                        padding: '6px 14px',
                                        borderRadius: '50px',
                                        backgroundColor: 'var(--color-background)',
                                        color: 'var(--color-primary)',
                                        fontSize: '0.88rem',
                                        fontWeight: '600',
                                        border: '1px solid rgba(26, 77, 46, 0.14)',
                                    }}
                                >
                                    {loadingItems ? 'Syncing...' : `${allPhotos.length} Photos`}
                                </span>
                                <span
                                    style={{
                                        padding: '6px 14px',
                                        borderRadius: '50px',
                                        backgroundColor: 'var(--color-background)',
                                        color: 'var(--color-primary)',
                                        fontSize: '0.88rem',
                                        fontWeight: '600',
                                        border: '1px solid rgba(26, 77, 46, 0.14)',
                                    }}
                                >
                                    {loadingItems ? 'Syncing...' : `${allVideos.length} Videos`}
                                </span>
                            </div>
                            <motion.button
                                type="button"
                                onClick={() => setGalleryOpen(true)}
                                whileHover={{ scale: 1.05, y: -2, boxShadow: '0 14px 28px rgba(212, 175, 55, 0.4)' }}
                                whileTap={{ scale: 0.96 }}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    backgroundColor: 'var(--color-primary)',
                                    color: '#fff',
                                    padding: '15px 34px',
                                    borderRadius: '50px',
                                    fontSize: '1.05rem',
                                    fontWeight: '600',
                                    boxShadow: '0 10px 24px rgba(26, 77, 46, 0.25)',
                                    transform: 'translateZ(28px)',
                                }}
                            >
                                <Images size={19} />
                                Open Gallery
                            </motion.button>
                        </TiltCard3D>
                    </Reveal3D>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '16px',
                                marginBottom: '20px',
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

                                {session && selectableItems.length > 0 && (
                                    <motion.button
                                        whileHover={{ scale: 1.04 }}
                                        whileTap={{ scale: 0.96 }}
                                        onClick={toggleSelectionMode}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '7px',
                                            backgroundColor: selectionMode ? 'var(--color-secondary)' : '#fff',
                                            color: selectionMode ? '#fff' : '#333',
                                            border: selectionMode ? '1px solid var(--color-secondary)' : '1px solid #d1d5db',
                                            padding: '10px 16px',
                                            borderRadius: '50px',
                                            fontWeight: '600',
                                            fontSize: '0.88rem',
                                        }}
                                    >
                                        <CheckSquare size={16} />
                                        {selectionMode ? 'Cancel Select' : 'Multi-Select'}
                                    </motion.button>
                                )}

                                {session && (
                                    <motion.button
                                        whileHover={{ scale: 1.04 }}
                                        whileTap={{ scale: 0.96 }}
                                        onClick={requestSignOut}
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

                                <motion.button
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={handleCloseGallery}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        backgroundColor: '#f3f4f6',
                                        color: '#1f2937',
                                        border: '1px solid #d1d5db',
                                        padding: '10px 16px',
                                        borderRadius: '50px',
                                        fontWeight: '600',
                                        fontSize: '0.88rem',
                                    }}
                                >
                                    <X size={15} />
                                    Close Gallery
                                </motion.button>
                            </div>
                        </div>

                        {/* Section Filter Tabs */}
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '26px' }}>
                            {[
                                { id: 'all', label: `All (${allPhotos.length + allVideos.length})` },
                                { id: 'photos', label: `Photos (${allPhotos.length})` },
                                { id: 'videos', label: `Videos (${allVideos.length})` },
                            ].map((tab) => {
                                const active = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        style={{
                                            padding: '9px 18px',
                                            borderRadius: '50px',
                                            fontWeight: '600',
                                            fontSize: '0.9rem',
                                            backgroundColor: active ? 'var(--color-primary)' : '#fff',
                                            color: active ? '#fff' : '#374151',
                                            border: active ? '1px solid var(--color-primary)' : '1px solid #d1d5db',
                                        }}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                {/* Multi-Select Action Bar */}
                <AnimatePresence>
                    {session && selectionMode && selectableItems.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            style={{
                                backgroundColor: '#fff',
                                border: '1px solid rgba(212, 175, 55, 0.4)',
                                borderRadius: '14px',
                                padding: '14px 20px',
                                marginBottom: '26px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '12px',
                                boxShadow: '0 8px 22px rgba(26, 77, 46, 0.08)',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                <button
                                    type="button"
                                    onClick={handleToggleSelectAll}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        backgroundColor: allSelected ? 'var(--color-primary)' : '#f3f4f6',
                                        color: allSelected ? '#fff' : '#1f2937',
                                        padding: '8px 16px',
                                        borderRadius: '10px',
                                        fontWeight: '600',
                                        fontSize: '0.9rem',
                                    }}
                                >
                                    {allSelected ? <CheckSquare size={16} /> : <Square size={16} />}
                                    {allSelected ? 'Deselect All' : `Select All (${selectableItems.length})`}
                                </button>
                                <span style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>
                                    {selectedIds.length} of {selectableItems.length} items selected (click cards to toggle)
                                </span>
                            </div>

                            <button
                                type="button"
                                disabled={selectedIds.length === 0}
                                onClick={requestBulkDelete}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    backgroundColor: selectedIds.length > 0 ? '#dc2626' : '#e5e7eb',
                                    color: selectedIds.length > 0 ? '#fff' : '#9ca3af',
                                    padding: '9px 18px',
                                    borderRadius: '10px',
                                    fontWeight: '600',
                                    fontSize: '0.9rem',
                                    cursor: selectedIds.length > 0 ? 'pointer' : 'not-allowed',
                                }}
                            >
                                <Trash2 size={16} />
                                Delete Selected ({selectedIds.length})
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Status message when uploader panel is collapsed */}
                {!showUploadPanel && uploadStatus.message && (
                    <p
                        style={{
                            marginBottom: '20px',
                            padding: '10px 16px',
                            borderRadius: '10px',
                            backgroundColor: uploadStatus.type === 'error' ? '#fef2f2' : '#f0fdf4',
                            color: uploadStatus.type === 'error' ? '#b91c1c' : 'var(--color-primary)',
                            fontSize: '0.92rem',
                            fontWeight: '500',
                        }}
                    >
                        {uploadStatus.message}
                    </p>
                )}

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
                {(activeTab === 'all' || activeTab === 'photos') && (
                    <>
                        <Reveal3D delay={0.05}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                                <h3 style={{ color: 'var(--color-primary-light)', margin: 0 }}>Photos</h3>
                                {loadingItems && <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>Loading gallery...</span>}
                            </div>
                        </Reveal3D>
                        {allPhotos.length === 0 && !loadingItems ? (
                            <p style={{ color: 'var(--color-text-light)', marginBottom: '50px' }}>
                                No photos in the gallery yet. Sign in with Admin Upload to add photos.
                            </p>
                        ) : (
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
                                    gap: '22px',
                                    marginBottom: activeTab === 'all' ? '60px' : '10px',
                                }}
                            >
                                {allPhotos.map((photo, index) => {
                                    const isSelected = selectedIds.includes(photo.id);
                                    return (
                                        <Reveal3D key={photo.id} delay={(index % 4) * 0.06}>
                                            <TiltCard3D
                                                maxTilt={10}
                                                scaleOnHover={1.03}
                                                onClick={() => {
                                                    if (selectionMode) {
                                                        toggleItemSelection(photo.id);
                                                    } else {
                                                        setSelectedPhotoIndex(index);
                                                    }
                                                }}
                                                className="gallery-item"
                                                style={{
                                                    aspectRatio: '16/9',
                                                    backgroundColor: '#ddd',
                                                    borderRadius: '14px',
                                                    overflow: 'hidden',
                                                    cursor: 'pointer',
                                                    boxShadow: isSelected
                                                        ? '0 0 0 3px var(--color-secondary), 0 14px 30px rgba(212, 175, 55, 0.35)'
                                                        : '0 14px 30px rgba(0,0,0,0.1)',
                                                    border: isSelected
                                                        ? '2px solid var(--color-secondary)'
                                                        : '1px solid rgba(212, 175, 55, 0.25)',
                                                }}
                                            >
                                                <img
                                                    src={photo.src}
                                                    alt={photo.alt}
                                                    loading="lazy"
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.45s ease' }}
                                                    className="gallery-img"
                                                />
                                                <CardAdminControl
                                                    session={session}
                                                    item={photo}
                                                    selectionMode={selectionMode}
                                                    isSelected={isSelected}
                                                    onToggleSelect={toggleItemSelection}
                                                    onRequestDelete={requestSingleDelete}
                                                />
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
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {/* Videos */}
                {(activeTab === 'all' || activeTab === 'videos') && (
                    <>
                        <Reveal3D>
                            <h3 style={{ marginBottom: '20px', color: 'var(--color-primary-light)' }}>Videos</h3>
                        </Reveal3D>
                        {allVideos.length === 0 && !loadingItems ? (
                            <p style={{ color: 'var(--color-text-light)' }}>
                                No videos uploaded yet. Sign in with Admin Upload to publish videos.
                            </p>
                        ) : (
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                                    gap: '28px',
                                }}
                            >
                                {allVideos.map((vid, idx) => {
                                    const isSelected = selectedIds.includes(vid.id);
                                    return (
                                        <Reveal3D key={vid.id} delay={idx * 0.08}>
                                            <TiltCard3D
                                                maxTilt={8}
                                                scaleOnHover={1.03}
                                                onClick={() => {
                                                    if (selectionMode) {
                                                        toggleItemSelection(vid.id);
                                                    } else {
                                                        setSelectedVideo(vid);
                                                    }
                                                }}
                                                style={{
                                                    backgroundColor: '#fff',
                                                    padding: '16px',
                                                    borderRadius: '14px',
                                                    boxShadow: isSelected
                                                        ? '0 0 0 3px var(--color-secondary), 0 14px 30px rgba(212, 175, 55, 0.3)'
                                                        : '0 12px 28px rgba(0,0,0,0.07)',
                                                    cursor: 'pointer',
                                                    border: isSelected
                                                        ? '2px solid var(--color-secondary)'
                                                        : '1px solid rgba(212, 175, 55, 0.2)',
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
                                                    <CardAdminControl
                                                        session={session}
                                                        item={vid}
                                                        selectionMode={selectionMode}
                                                        isSelected={isSelected}
                                                        onToggleSelect={toggleItemSelection}
                                                        onRequestDelete={requestSingleDelete}
                                                        isVideo
                                                    />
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
                                                        Watch Video
                                                    </span>
                                                </div>
                                                <h4 style={{ fontSize: '1.05rem', transform: 'translateZ(15px)' }}>{vid.title}</h4>
                                            </TiltCard3D>
                                        </Reveal3D>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}
                    </motion.div>
                )}
            </div>

            {/* Confirmation Modal (Delete & Sign Out) */}
            <AnimatePresence>
                {confirmDialog && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => !confirmBusy && setConfirmDialog(null)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(10, 20, 14, 0.85)',
                            backdropFilter: 'blur(8px)',
                            zIndex: 2100,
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
                                padding: '30px',
                                maxWidth: '430px',
                                width: '100%',
                                textAlign: 'center',
                                position: 'relative',
                                boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
                            }}
                        >
                            <div
                                style={{
                                    width: '54px',
                                    height: '54px',
                                    borderRadius: '50%',
                                    backgroundColor: confirmDialog.type === 'delete' ? '#fef2f2' : 'rgba(26, 77, 46, 0.1)',
                                    color: confirmDialog.type === 'delete' ? '#dc2626' : 'var(--color-primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 14px',
                                }}
                            >
                                {confirmDialog.type === 'delete' ? <AlertTriangle size={26} /> : <LogOut size={24} />}
                            </div>
                            <h3 style={{ fontSize: '1.4rem', marginBottom: '10px', color: '#111827' }}>
                                {confirmDialog.title}
                            </h3>
                            <p style={{ color: 'var(--color-text-light)', marginBottom: '24px', lineHeight: 1.55 }}>
                                {confirmDialog.type === 'delete' ? (
                                    <>Are you sure you want to delete <strong>{confirmDialog.label}</strong>? This will permanently remove it from the live gallery.</>
                                ) : (
                                    'Are you sure you want to sign out of the Admin Upload session?'
                                )}
                            </p>
                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                                <button
                                    type="button"
                                    disabled={confirmBusy}
                                    onClick={() => setConfirmDialog(null)}
                                    style={{
                                        backgroundColor: '#f3f4f6',
                                        color: '#374151',
                                        padding: '11px 22px',
                                        borderRadius: '50px',
                                        fontWeight: '600',
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={confirmBusy}
                                    onClick={handleConfirmAction}
                                    style={{
                                        backgroundColor: confirmDialog.type === 'delete' ? '#dc2626' : 'var(--color-primary)',
                                        color: '#fff',
                                        padding: '11px 24px',
                                        borderRadius: '50px',
                                        fontWeight: '600',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        opacity: confirmBusy ? 0.75 : 1,
                                    }}
                                >
                                    {confirmBusy ? (
                                        <Loader2 size={16} className="spin-icon" />
                                    ) : confirmDialog.type === 'delete' ? (
                                        <Trash2 size={16} />
                                    ) : (
                                        <LogOut size={16} />
                                    )}
                                    {confirmBusy ? confirmDialog.busyLabel : confirmDialog.confirmLabel}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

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
                                maxWidth: '820px',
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
                                    backgroundColor: '#f3f4f6',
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
