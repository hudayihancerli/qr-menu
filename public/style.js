(() => {
    // 1. Scroll active category chip into view inside horizontal scroller
    const scroller = document.getElementById('categoryScroller');
    if (scroller) {
        const activeChip = scroller.querySelector('[aria-current="page"]');
        if (activeChip && typeof activeChip.scrollIntoView === 'function') {
            activeChip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });
        }

        // Scroll-edge fade fallback for browsers without scroll-driven animations
        if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && !CSS.supports('animation-timeline', 'scroll()')) {
            const first = scroller.firstElementChild;
            const last = scroller.lastElementChild;
            if (first && last && first !== last && 'IntersectionObserver' in window) {
                const observer = new IntersectionObserver(
                    (entries) => {
                        for (const entry of entries) {
                            const hasMore = entry.intersectionRatio < 1;
                            if (entry.target === first) {
                                scroller.classList.toggle('more-start', hasMore);
                            } else if (entry.target === last) {
                                scroller.classList.toggle('more-end', hasMore);
                            }
                        }
                    },
                    { root: scroller, threshold: 1, rootMargin: '1px' }
                );
                observer.observe(first);
                observer.observe(last);
            }
        }
    }

    // 2. Instant Turkish-aware client-side search filter
    const searchInput = document.getElementById('menuSearch');
    const cards = Array.from(document.querySelectorAll('.menu-card'));
    const countEl = document.getElementById('productCount');
    const emptyEl = document.getElementById('emptySearchState');
    const clearBtn = document.getElementById('clearSearchBtn');

    if (searchInput && cards.length > 0) {
        const total = countEl ? Number(countEl.dataset.total || cards.length) : cards.length;

        const applyFilter = () => {
            const query = searchInput.value.trim().toLocaleLowerCase('tr-TR');
            let visible = 0;

            for (const card of cards) {
                const haystack = (card.dataset.search || card.textContent || '').toLocaleLowerCase('tr-TR');
                const match = !query || haystack.includes(query);
                card.hidden = !match;
                if (match) visible += 1;
            }

            if (countEl) {
                countEl.textContent = query ? `${visible} / ${total} ürün` : `${total} ürün`;
            }
            if (emptyEl) {
                emptyEl.hidden = visible > 0;
            }
        };

        searchInput.addEventListener('input', applyFilter);

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                applyFilter();
                searchInput.focus();
            });
        }
    }

    // 3. Long-press (2 seconds) product share dialog (Copy Link + WhatsApp)
    const shareDialog = document.getElementById('shareDialog');
    const shareTitleEl = document.getElementById('shareDialogTitle');
    const shareSubEl = document.getElementById('shareDialogSub');
    const shareLinkInput = document.getElementById('shareLinkInput');
    const copyBtn = document.getElementById('copyShareLinkBtn');
    const waLink = document.getElementById('whatsappShareLink');
    const copyStatusEl = document.getElementById('shareCopyStatus');
    const shareCloseBtn = document.getElementById('shareCloseBtn');

    function legacyCopy(text) {
        const previousFocus = document.activeElement;
        const field = Object.assign(document.createElement('textarea'), { value: text });
        field.setAttribute('readonly', '');
        field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
        document.body.append(field);
        field.select();
        try {
            return document.execCommand('copy');
        } finally {
            field.remove();
            if (previousFocus && typeof previousFocus.focus === 'function') {
                previousFocus.focus({ preventScroll: true });
            }
        }
    }

    if (shareDialog && cards.length > 0) {
        const HOLD_DURATION_MS = 1500;
        let holdTimer = null;
        let activeCard = null;
        let startX = 0;
        let startY = 0;
        let suppressUntil = 0;
        let pressedOutside = false;

        const cancelHold = () => {
            if (holdTimer) {
                clearTimeout(holdTimer);
                holdTimer = null;
            }
            if (activeCard) {
                activeCard.classList.remove('is-holding');
                activeCard = null;
            }
        };

        const openShareForCard = (card) => {
            const title = card.dataset.shareTitle || 'Menü Ürünü';
            const price = card.dataset.sharePrice ? `${card.dataset.sharePrice}₺` : '';
            const relUrl = card.dataset.shareUrl || `#${card.id || ''}`;
            const fullUrl = new URL(relUrl, window.location.href).href;

            if (shareTitleEl) shareTitleEl.textContent = title;
            if (shareSubEl) shareSubEl.textContent = price ? `${price} · Bağlantıyı kopyalayın veya WhatsApp'tan gönderin` : 'Bağlantıyı kopyalayın veya WhatsApp\'tan gönderin';
            if (shareLinkInput) shareLinkInput.value = fullUrl;
            if (copyStatusEl) copyStatusEl.textContent = '';

            if (waLink) {
                const waText = price ? `${title} (${price}) - Cafe Menü: ${fullUrl}` : `${title} - Cafe Menü: ${fullUrl}`;
                waLink.href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
            }

            if (typeof navigator.vibrate === 'function') {
                navigator.vibrate(40);
            }

            pressedOutside = false;
            if (typeof shareDialog.showModal === 'function') {
                shareDialog.showModal();
            } else {
                shareDialog.setAttribute('open', '');
            }
        };

        for (const card of cards) {
            card.addEventListener('pointerdown', (e) => {
                if (e.button !== 0 && e.pointerType === 'mouse') return;
                cancelHold();
                activeCard = card;
                startX = e.clientX;
                startY = e.clientY;
                card.classList.add('is-holding');

                holdTimer = setTimeout(() => {
                    const target = activeCard;
                    suppressUntil = Date.now() + 700;
                    cancelHold();
                    if (target) openShareForCard(target);
                }, HOLD_DURATION_MS);
            });

            card.addEventListener('pointermove', (e) => {
                if (!activeCard) return;
                if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) {
                    cancelHold();
                }
            });

            card.addEventListener('pointerup', cancelHold);
            card.addEventListener('pointercancel', cancelHold);
            card.addEventListener('contextmenu', (e) => {
                if (Date.now() < suppressUntil || activeCard) {
                    e.preventDefault();
                }
            });
        }

        document.addEventListener(
            'click',
            (e) => {
                if (Date.now() < suppressUntil) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            },
            true
        );

        if (shareCloseBtn) {
            shareCloseBtn.addEventListener('click', () => shareDialog.close());
        }

        // Click outside to close only when a fresh pointerdown started outside after dialog opened
        const isOutside = (e) => {
            const r = shareDialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        shareDialog.addEventListener('pointerdown', (e) => {
            if (Date.now() < suppressUntil) {
                pressedOutside = false;
                return;
            }
            pressedOutside = isOutside(e);
        });
        shareDialog.addEventListener('pointerup', (e) => {
            if (Date.now() < suppressUntil) {
                pressedOutside = false;
                return;
            }
            if (pressedOutside && isOutside(e)) {
                pressedOutside = false;
                shareDialog.close();
            }
            pressedOutside = false;
        });

        if (copyBtn && shareLinkInput) {
            let statusTimer = null;
            copyBtn.addEventListener('click', async () => {
                const text = shareLinkInput.value;
                if (!text) return;

                let ok = false;
                try {
                    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                        await navigator.clipboard.writeText(text);
                        ok = true;
                    } else {
                        ok = legacyCopy(text);
                    }
                } catch {
                    ok = legacyCopy(text);
                }

                if (copyStatusEl) {
                    clearTimeout(statusTimer);
                    copyStatusEl.textContent = ok ? 'Link kopyalandı!' : 'Kopyalanamadı, lütfen bağlantıyı seçip kopyalayın.';
                    copyStatusEl.style.color = ok ? '#1F7A4D' : '#B9382C';
                    statusTimer = setTimeout(() => {
                        copyStatusEl.textContent = '';
                    }, 2500);
                }
            });
        }
    }

    // Highlight shared product when opened via #prod-... hash
    if (window.location.hash && window.location.hash.length > 1) {
        const target = document.getElementById(window.location.hash.slice(1));
        if (target && target.classList.contains('menu-card')) {
            target.classList.add('is-highlighted');
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => target.classList.remove('is-highlighted'), 2800);
        }
    }

    // 4. Floating back-to-top button
    const topBtn = document.getElementById('myBtn');
    if (topBtn) {
        const toggleTopBtn = () => {
            topBtn.classList.toggle('is-visible', window.scrollY > 220);
        };
        window.addEventListener('scroll', toggleTopBtn, { passive: true });
        toggleTopBtn();

        topBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
})();
