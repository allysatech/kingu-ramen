/**
 * Kingu Ramen 3D Hero Mascot Video Controller
 * Handles seamless autoplay, static poster crossfade, reduced-motion accessibility,
 * fallback on playback error, and offscreen/hidden-tab pause.
 */
(() => {
    'use strict';

    function initHeroMascotVideo() {
        const stage = document.getElementById('hero-mascot-stage');
        const video = document.getElementById('kingu-mascot-video');
        const heroSection = document.getElementById('hero');
        if (!stage || !video) return;

        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        let isHeroVisible = true;
        let hasPlaybackFailed = false;

        const showStaticFallback = () => {
            stage.classList.add('is-static-fallback');
            stage.classList.remove('is-playing');
            try {
                video.pause();
                video.currentTime = 0;
            } catch (_) {}
        };

        const tryPlayVideo = () => {
            if (hasPlaybackFailed || reducedMotionQuery.matches || document.hidden || !isHeroVisible) {
                return;
            }
            stage.classList.remove('is-static-fallback');
            video.muted = true;
            video.defaultMuted = true;
            video.playsInline = true;
            video.loop = true;

            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {
                    // Autoplay blocked by browser policy -> keep crisp poster visible cleanly
                    if (video.paused && video.readyState < 2) {
                        showStaticFallback();
                    }
                });
            }
        };

        const markPlaying = () => {
            if (hasPlaybackFailed || reducedMotionQuery.matches) return;
            stage.classList.remove('is-static-fallback');
            stage.classList.add('is-playing');
        };

        video.addEventListener('playing', markPlaying);
        video.addEventListener('loadeddata', () => {
            if (!video.paused) markPlaying();
        });

        const handleVideoError = () => {
            hasPlaybackFailed = true;
            showStaticFallback();
        };

        video.addEventListener('error', handleVideoError);
        const sourceEl = video.querySelector('source');
        if (sourceEl) {
            sourceEl.addEventListener('error', handleVideoError);
        }

        const handleReducedMotion = () => {
            if (reducedMotionQuery.matches) {
                showStaticFallback();
            } else {
                tryPlayVideo();
            }
        };

        if (typeof reducedMotionQuery.addEventListener === 'function') {
            reducedMotionQuery.addEventListener('change', handleReducedMotion);
        } else if (typeof reducedMotionQuery.addListener === 'function') {
            reducedMotionQuery.addListener(handleReducedMotion);
        }

        if ('IntersectionObserver' in window && heroSection) {
            const observer = new IntersectionObserver(
                (entries) => {
                    const entry = entries[0];
                    isHeroVisible = !!(entry && entry.isIntersecting);
                    if (isHeroVisible && !document.hidden && !reducedMotionQuery.matches && !hasPlaybackFailed) {
                        tryPlayVideo();
                    } else {
                        try {
                            video.pause();
                        } catch (_) {}
                    }
                },
                { threshold: 0.08 }
            );
            observer.observe(heroSection);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                try {
                    video.pause();
                } catch (_) {}
            } else if (isHeroVisible && !reducedMotionQuery.matches && !hasPlaybackFailed) {
                tryPlayVideo();
            }
        });

        // Initial activation
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        video.controls = false;

        if (reducedMotionQuery.matches) {
            showStaticFallback();
        } else {
            if (video.readyState >= 2 && !video.paused) {
                markPlaying();
            }
            tryPlayVideo();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeroMascotVideo, { once: true });
    } else {
        initHeroMascotVideo();
    }
})();
