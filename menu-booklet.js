/**
 * Kingu Ramen Interactive 3D Page-Flip Digital Menu Booklet
 * Supports both full-screen modal (triggered from navbar / View Menu CTA)
 * and inline page mount (#kingu-booklet-inline-mount on menu.html).
 */
class KinguMenuBooklet {
    constructor() {
        this.pages = [
            {
                id: 'ramen',
                label: '1 · RAMEN',
                src: 'assets/menu/kingu-menu-page-1.jpg?v=booklet-13.0',
                alt: 'Kingu Ramen Digital Menu — Page 1: Ramen'
            },
            {
                id: 'snacks',
                label: '2 · SNACKS, RICE & DRINKS',
                src: 'assets/menu/kingu-menu-page-2.jpg?v=booklet-13.0',
                alt: 'Kingu Ramen Digital Menu — Page 2: Snacks, Rice & Drinks'
            }
        ];

        this.pdfUrl = 'assets/menu/kingu-ramen-digital-menu.pdf';
        this.modalInstance = null;
        this.inlineInstance = null;
        this.activeModalOpen = false;
        this.prevBodyOverflow = '';

        this.initTriggers();
        this.initInlineMount();
        this.bindGlobalKeys();
    }

    getLang() {
        if (window.kinguApp && window.kinguApp.currentLang) {
            return window.kinguApp.currentLang === 'en' ? 'en' : 'bm';
        }
        return document.documentElement.lang === 'en' ? 'en' : 'bm';
    }

    getHintText() {
        return this.getLang() === 'en'
            ? 'Swipe or drag left / right to flip • Double-tap to zoom'
            : 'Leret atau seret kiri / kanan untuk selak • Tekan 2x untuk zum';
    }

    playFlipSound() {
        if (window.kinguSound && typeof window.kinguSound.playClick === 'function') {
            try {
                window.kinguSound.playClick();
            } catch (_) {}
        }
    }

    preloadImages() {
        this.pages.forEach((p) => {
            const img = new Image();
            img.src = p.src;
        });
    }

    buildShellHTML(isModal) {
        const tabsHtml = this.pages
            .map(
                (p, idx) =>
                    `<button type="button" class="booklet-tab ${idx === 0 ? 'active' : ''}" data-booklet-tab="${idx}">${p.label}</button>`
            )
            .join('');

        const closeBtnHtml = isModal
            ? `<button type="button" class="booklet-close-btn" data-booklet-close aria-label="Close menu booklet">✕</button>`
            : '';

        return `
            <div class="booklet-shell" data-page="0">
                <div class="booklet-topbar">
                    <div class="booklet-brand-cluster">
                        <img src="assets/images/kingu_logo_icon.png" alt="Kingu Ramen" class="booklet-brand-icon">
                        <div class="booklet-brand-meta">
                            <span class="booklet-brand-name">KINGU RAMEN</span>
                            <span class="booklet-brand-tag">DIGITAL MENU</span>
                        </div>
                    </div>

                    <div class="booklet-tabs" role="tablist" aria-label="Menu Pages">
                        ${tabsHtml}
                    </div>

                    <div class="booklet-tools">
                        <div class="booklet-zoom-group" aria-label="Zoom controls">
                            <button type="button" class="booklet-tool-btn" data-booklet-zoom="out" aria-label="Zoom out">−</button>
                            <button type="button" class="booklet-tool-btn booklet-zoom-readout" data-booklet-zoom="reset" aria-label="Reset zoom">100%</button>
                            <button type="button" class="booklet-tool-btn" data-booklet-zoom="in" aria-label="Zoom in">+</button>
                        </div>
                        <a href="${this.pdfUrl}" download="Kingu-Ramen-Digital-Menu.pdf" class="booklet-tool-btn booklet-pdf-btn" title="Download PDF">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            <span>PDF</span>
                        </a>
                        ${closeBtnHtml}
                    </div>
                </div>

                <div class="booklet-stage-row">
                    <button type="button" class="booklet-nav-btn booklet-nav-prev" data-booklet-prev aria-label="Previous page">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
                    </button>

                    <div class="booklet-stage">
                        <div class="booklet-viewport" data-booklet-viewport tabindex="0">
                            <div class="booklet-zoom-layer" data-booklet-zoom-layer>
                                <div class="booklet-card" data-booklet-card data-page="0">
                                    <div class="booklet-face booklet-face-front">
                                        <img src="${this.pages[0].src}" alt="${this.pages[0].alt}" class="booklet-page-img" draggable="false" decoding="async">
                                        <div class="booklet-crease-overlay" aria-hidden="true"></div>
                                        <div class="booklet-sheen" aria-hidden="true"></div>
                                        <button type="button" class="booklet-corner-peel" data-booklet-flip aria-label="Flip to Page 2">
                                            <span class="peel-fold"></span>
                                        </button>
                                    </div>
                                    <div class="booklet-face booklet-face-back">
                                        <img src="${this.pages[1].src}" alt="${this.pages[1].alt}" class="booklet-page-img" draggable="false" decoding="async">
                                        <div class="booklet-crease-overlay" aria-hidden="true"></div>
                                        <div class="booklet-sheen" aria-hidden="true"></div>
                                        <button type="button" class="booklet-corner-peel" data-booklet-flip aria-label="Flip to Page 1">
                                            <span class="peel-fold"></span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button type="button" class="booklet-nav-btn booklet-nav-next" data-booklet-next aria-label="Next page">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
                    </button>
                </div>

                <div class="booklet-bottombar">
                    <div class="booklet-mobile-nav">
                        <button type="button" class="booklet-mobile-arrow" data-booklet-prev aria-label="Previous page">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
                        </button>
                        <div class="booklet-dots">
                            <button type="button" class="booklet-dot active" data-booklet-dot="0" aria-label="Page 1"></button>
                            <button type="button" class="booklet-dot" data-booklet-dot="1" aria-label="Page 2"></button>
                        </div>
                        <span class="booklet-counter" data-booklet-counter>1 / 2</span>
                        <button type="button" class="booklet-mobile-arrow" data-booklet-next aria-label="Next page">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
                        </button>
                    </div>
                    <p class="booklet-hint" data-booklet-hint>${this.getHintText()}</p>
                </div>
            </div>
        `;
    }

    createInstance(hostEl, isModal) {
        hostEl.innerHTML = this.buildShellHTML(isModal);

        const shell = hostEl.querySelector('.booklet-shell');
        const viewport = hostEl.querySelector('[data-booklet-viewport]');
        const zoomLayer = hostEl.querySelector('[data-booklet-zoom-layer]');
        const card = hostEl.querySelector('[data-booklet-card]');
        const tabs = Array.from(hostEl.querySelectorAll('[data-booklet-tab]'));
        const dots = Array.from(hostEl.querySelectorAll('[data-booklet-dot]'));
        const counterEl = hostEl.querySelector('[data-booklet-counter]');
        const zoomReadoutEl = hostEl.querySelector('.booklet-zoom-readout');
        const hintEl = hostEl.querySelector('[data-booklet-hint]');

        const state = {
            hostEl,
            shell,
            viewport,
            zoomLayer,
            card,
            tabs,
            dots,
            counterEl,
            zoomReadoutEl,
            hintEl,
            isModal,
            currentPage: 0,
            baseAngle: 0,
            zoom: 1,
            panX: 0,
            panY: 0,
            dragging: false,
            dragMode: null,
            pointerId: null,
            startX: 0,
            startY: 0,
            startPanX: 0,
            startPanY: 0,
            lastX: 0,
            lastTime: 0,
            velocityX: 0,
            dragDeg: 0,
            lastTapTime: 0
        };

        const applyCardTransform = (angleDeg, immediate = false) => {
            if (immediate) {
                card.classList.add('is-dragging');
            } else {
                card.classList.remove('is-dragging');
            }
            const progress = Math.abs(Math.sin((angleDeg * Math.PI) / 180));
            const scaleLift = state.dragging ? 1 + 0.025 * progress : 1;
            card.style.transform = `rotateY(${angleDeg.toFixed(2)}deg) scale(${scaleLift.toFixed(4)})`;
            shell.style.setProperty('--flip-sheen', progress.toFixed(3));
        };

        const applyZoomTransform = () => {
            const rect = viewport.getBoundingClientRect();
            const maxX = rect.width ? ((state.zoom - 1) * rect.width) / 2 : 0;
            const maxY = rect.height ? ((state.zoom - 1) * rect.height) / 2 : 0;
            state.panX = Math.max(-maxX, Math.min(maxX, state.panX));
            state.panY = Math.max(-maxY, Math.min(maxY, state.panY));

            if (state.zoom <= 1.001) {
                state.zoom = 1;
                state.panX = 0;
                state.panY = 0;
            }
            zoomLayer.style.transform = `translate3d(${state.panX.toFixed(1)}px, ${state.panY.toFixed(1)}px, 0) scale(${state.zoom})`;
            viewport.classList.toggle('is-zoomed', state.zoom > 1);
            if (zoomReadoutEl) {
                zoomReadoutEl.textContent = `${Math.round(state.zoom * 100)}%`;
            }
        };

        const syncUI = () => {
            shell.setAttribute('data-page', String(state.currentPage));
            card.setAttribute('data-page', String(state.currentPage));
            tabs.forEach((btn, i) => btn.classList.toggle('active', i === state.currentPage));
            dots.forEach((dot, i) => dot.classList.toggle('active', i === state.currentPage));
            if (counterEl) {
                counterEl.textContent = `${state.currentPage + 1} / ${this.pages.length}`;
            }
            if (hintEl) {
                hintEl.textContent = this.getHintText();
            }
        };

        const setZoom = (nextZoom) => {
            state.zoom = Math.max(1, Math.min(2.2, nextZoom));
            applyZoomTransform();
        };

        const stepPage = (direction) => {
            if (state.zoom > 1) {
                setZoom(1);
            }
            state.baseAngle += direction * 180;
            state.currentPage = Math.abs(Math.round(state.baseAngle / 180)) % 2;
            applyCardTransform(state.baseAngle, false);
            syncUI();
            this.playFlipSound();
        };

        const goToPage = (targetPage, preferredDirection = null) => {
            const normalized = targetPage % 2;
            if (state.zoom > 1) {
                setZoom(1);
            }
            if (normalized === state.currentPage) {
                applyCardTransform(state.baseAngle, false);
                syncUI();
                return;
            }
            const dir = preferredDirection !== null ? preferredDirection : (normalized > state.currentPage ? -1 : 1);
            state.baseAngle += dir * 180;
            state.currentPage = Math.abs(Math.round(state.baseAngle / 180)) % 2;
            applyCardTransform(state.baseAngle, false);
            syncUI();
            this.playFlipSound();
        };

        // Button listeners
        hostEl.querySelectorAll('[data-booklet-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
                goToPage(Number(btn.getAttribute('data-booklet-tab')));
            });
        });

        hostEl.querySelectorAll('[data-booklet-dot]').forEach((dot) => {
            dot.addEventListener('click', () => {
                goToPage(Number(dot.getAttribute('data-booklet-dot')));
            });
        });

        hostEl.querySelectorAll('[data-booklet-prev]').forEach((btn) => {
            btn.addEventListener('click', () => stepPage(1));
        });

        hostEl.querySelectorAll('[data-booklet-next]').forEach((btn) => {
            btn.addEventListener('click', () => stepPage(-1));
        });

        hostEl.querySelectorAll('[data-booklet-flip]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                stepPage(-1);
            });
        });

        hostEl.querySelectorAll('[data-booklet-zoom]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const action = btn.getAttribute('data-booklet-zoom');
                if (action === 'in') {
                    setZoom(state.zoom < 1.5 ? 1.6 : 2.2);
                } else if (action === 'out') {
                    setZoom(state.zoom > 1.7 ? 1.6 : 1);
                } else {
                    setZoom(1);
                }
            });
        });

        if (isModal) {
            hostEl.querySelectorAll('[data-booklet-close]').forEach((btn) => {
                btn.addEventListener('click', () => this.closeModal());
            });
            hostEl.addEventListener('click', (e) => {
                if (e.target === hostEl) {
                    this.closeModal();
                }
            });
        }

        // Pointer drag (live swipe right/left to flip OR pan while zoomed)
        viewport.addEventListener('pointerdown', (e) => {
            if (e.target.closest('button, a')) return;
            if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

            const now = Date.now();
            if (now - state.lastTapTime < 280) {
                state.lastTapTime = 0;
                setZoom(state.zoom > 1.05 ? 1 : 1.6);
                return;
            }
            state.lastTapTime = now;

            state.dragging = true;
            state.dragMode = state.zoom > 1 ? 'pan' : 'flip';
            state.pointerId = e.pointerId;
            state.startX = e.clientX;
            state.startY = e.clientY;
            state.startPanX = state.panX;
            state.startPanY = state.panY;
            state.lastX = e.clientX;
            state.lastTime = performance.now();
            state.velocityX = 0;
            state.dragDeg = 0;

            viewport.classList.add('is-dragging');
            try {
                viewport.setPointerCapture(e.pointerId);
            } catch (_) {}
        });

        viewport.addEventListener('pointermove', (e) => {
            if (!state.dragging || e.pointerId !== state.pointerId) return;

            const dx = e.clientX - state.startX;
            const dy = e.clientY - state.startY;
            const now = performance.now();
            const dt = Math.max(1, now - state.lastTime);
            state.velocityX = (e.clientX - state.lastX) / dt;
            state.lastX = e.clientX;
            state.lastTime = now;

            if (state.dragMode === 'pan') {
                state.panX = state.startPanX + dx;
                state.panY = state.startPanY + dy;
                applyZoomTransform();
            } else {
                const width = Math.max(260, viewport.getBoundingClientRect().width);
                const rawDeg = (dx / width) * 180;
                state.dragDeg = Math.max(-180, Math.min(180, rawDeg));
                applyCardTransform(state.baseAngle + state.dragDeg, true);
            }
        });

        const finishDrag = (e) => {
            if (!state.dragging || (e.pointerId !== undefined && e.pointerId !== state.pointerId)) return;
            state.dragging = false;
            viewport.classList.remove('is-dragging');
            try {
                if (state.pointerId !== null) {
                    viewport.releasePointerCapture(state.pointerId);
                }
            } catch (_) {}

            if (state.dragMode === 'flip') {
                const dx = (e.clientX ?? state.lastX) - state.startX;
                const width = Math.max(260, viewport.getBoundingClientRect().width);
                const passedDistance = Math.abs(dx) >= width * 0.18;
                const passedVelocity = Math.abs(state.velocityX) >= 0.35 && Math.abs(dx) > 16;

                if (passedDistance || passedVelocity) {
                    const dir = dx >= 0 ? 1 : -1;
                    stepPage(dir);
                } else {
                    applyCardTransform(state.baseAngle, false);
                }
            }
            state.dragMode = null;
            state.pointerId = null;
        };

        viewport.addEventListener('pointerup', finishDrag);
        viewport.addEventListener('pointercancel', finishDrag);

        state.stepPage = stepPage;
        state.goToPage = goToPage;
        state.setZoom = setZoom;
        state.syncUI = syncUI;

        return state;
    }

    ensureModal() {
        if (this.modalInstance) return this.modalInstance;
        const overlay = document.createElement('div');
        overlay.className = 'booklet-modal-overlay';
        overlay.id = 'booklet-modal-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        document.body.appendChild(overlay);
        this.modalInstance = this.createInstance(overlay, true);
        return this.modalInstance;
    }

    openModal(pageIndex = 0) {
        this.preloadImages();

        // Collapse mobile nav drawer if open
        const navLinks = document.getElementById('nav-links');
        const navToggle = document.getElementById('nav-toggle');
        if (navLinks && navLinks.classList.contains('is-open')) {
            navLinks.classList.remove('is-open');
        }
        if (navToggle && navToggle.classList.contains('is-open')) {
            navToggle.classList.remove('is-open');
            navToggle.setAttribute('aria-expanded', 'false');
        }

        const inst = this.ensureModal();
        inst.setZoom(1);
        if (typeof pageIndex === 'number' && pageIndex !== inst.currentPage) {
            inst.goToPage(pageIndex);
        } else {
            inst.syncUI();
        }

        this.prevBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        this.activeModalOpen = true;

        inst.hostEl.setAttribute('aria-hidden', 'false');
        requestAnimationFrame(() => {
            inst.hostEl.classList.add('is-open');
        });
    }

    closeModal() {
        if (!this.modalInstance || !this.activeModalOpen) return;
        this.activeModalOpen = false;
        this.modalInstance.hostEl.classList.remove('is-open');
        this.modalInstance.hostEl.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = this.prevBodyOverflow || '';
    }

    initTriggers() {
        const triggers = document.querySelectorAll('[data-menu-booklet="open"]');
        if (triggers.length > 0) {
            this.preloadImages();
        }
        triggers.forEach((el) => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                this.openModal(0);
            });
        });
    }

    initInlineMount() {
        const mount = document.getElementById('kingu-booklet-inline-mount');
        if (!mount) return;
        this.preloadImages();
        this.inlineInstance = this.createInstance(mount, false);
    }

    bindGlobalKeys() {
        document.addEventListener('keydown', (e) => {
            const target = this.activeModalOpen ? this.modalInstance : this.inlineInstance;
            if (!target) return;

            if (this.activeModalOpen && e.key === 'Escape') {
                e.preventDefault();
                this.closeModal();
                return;
            }

            const tag = (e.target && e.target.tagName) || '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (e.key === 'ArrowRight') {
                if (this.activeModalOpen || document.activeElement?.closest('#kingu-booklet-inline-mount')) {
                    e.preventDefault();
                    target.stepPage(-1);
                }
            } else if (e.key === 'ArrowLeft') {
                if (this.activeModalOpen || document.activeElement?.closest('#kingu-booklet-inline-mount')) {
                    e.preventDefault();
                    target.stepPage(1);
                }
            } else if ((e.key === '+' || e.key === '=') && this.activeModalOpen) {
                e.preventDefault();
                target.setZoom(target.zoom < 1.5 ? 1.6 : 2.2);
            } else if (e.key === '-' && this.activeModalOpen) {
                e.preventDefault();
                target.setZoom(target.zoom > 1.7 ? 1.6 : 1);
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.kinguBooklet = new KinguMenuBooklet();
});
