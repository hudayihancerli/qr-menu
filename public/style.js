(() => {
    const STATS_NS = 'hudayihancerli-qrmenu';
    const isLocalHost =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';

    function trackMetric(metric) {
        if (isLocalHost) {
            fetch(`/api/stats/${metric}`, { method: 'POST' }).catch(() => {});
        } else {
            fetch(`https://abacus.jasoncameron.dev/hit/${STATS_NS}/${metric}`).catch(() => {});
        }
    }

    // Track real menu visit once per browser session
    try {
        if (!sessionStorage.getItem('qrmenu_visit_counted')) {
            sessionStorage.setItem('qrmenu_visit_counted', '1');
            trackMetric('visits');
        }
    } catch {
        trackMetric('visits');
    }

    // 1. Scroll active category chip into view inside horizontal scroller
    const scroller = document.getElementById('categoryScroller');
    if (scroller) {
        const activeChip = scroller.querySelector('[aria-current="page"]');
        if (activeChip && typeof activeChip.scrollIntoView === 'function') {
            activeChip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });
        }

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

    // 2. Search + Allergen Filter + 9-Language i18n + Table Badge (?masa=N)
    const searchInput = document.getElementById('menuSearch');
    const cards = Array.from(document.querySelectorAll('.menu-card'));
    const countEl = document.getElementById('productCount');
    const emptyEl = document.getElementById('emptySearchState');
    const clearBtn = document.getElementById('clearSearchBtn');
    const allergenBtns = Array.from(document.querySelectorAll('[data-allergen-filter]'));
    const langBtn = document.getElementById('langBtn');
    const langBtnLabel = document.getElementById('langBtnLabel');
    const langMenu = document.getElementById('langMenu');
    const langOptions = Array.from(document.querySelectorAll('.lang-option[data-lang]'));
    const tableBadge = document.getElementById('tableBadge');

    const LANG_SHORT_LABELS = {
        tr: 'TR · Türkçe',
        en: 'EN · English',
        de: 'DE · Deutsch',
        ru: 'RU · Русский',
        fa: 'FA · فارسی',
        zh: 'ZH · 中文',
        ko: 'KO · 한국어',
        ja: 'JA · 日本語',
        es: 'ES · Español'
    };

    const urlParams = new URLSearchParams(window.location.search);
    const tableParam = (urlParams.get('masa') || '').trim();
    let activeAllergen = 'all';
    let currentLang = 'tr';

    const dict = window.QR_MENU_I18N || {};
    const getT = () => dict[currentLang] || dict.tr || {};

    const applyFilters = () => {
        if (!cards.length) return;
        const t = getT();
        const total = countEl ? Number(countEl.dataset.total || cards.length) : cards.length;
        const query = searchInput ? searchInput.value.trim().toLocaleLowerCase(currentLang) : '';
        let visible = 0;

        for (const card of cards) {
            const haystack = (card.dataset.search || card.textContent || '').toLocaleLowerCase(currentLang);
            const matchSearch = !query || haystack.includes(query);

            const algList = (card.dataset.allergens || '').split(',').filter(Boolean);
            let matchAllergen = true;
            if (activeAllergen === 'vegetarian') {
                matchAllergen = algList.includes('vegetarian');
            } else if (activeAllergen.startsWith('no_')) {
                const excluded = activeAllergen.slice(3);
                matchAllergen = !algList.includes(excluded);
            }

            const show = matchSearch && matchAllergen;
            card.hidden = !show;
            if (show) visible += 1;
        }

        if (countEl) {
            const unit = t.productWord || 'ürün';
            countEl.textContent = (query || activeAllergen !== 'all') ? `${visible} / ${total} ${unit}` : `${total} ${unit}`;
        }
        if (emptyEl) {
            emptyEl.hidden = visible > 0;
        }
    };

    const updateTableBadge = () => {
        if (!tableBadge) return;
        if (tableParam) {
            const t = getT();
            tableBadge.textContent = `${t.tablePrefix || 'Masa'} ${tableParam}`;
            tableBadge.hidden = false;
        } else {
            tableBadge.hidden = true;
        }
    };

    // Preserve ?masa=N across category navigation links
    if (tableParam) {
        document.querySelectorAll('.category-chip').forEach((link) => {
            try {
                const u = new URL(link.href, window.location.href);
                u.searchParams.set('masa', tableParam);
                link.href = u.toString();
            } catch {
                // ignore
            }
        });
    }

    const applyLanguage = (langCode) => {
        currentLang = dict[langCode] ? langCode : 'tr';
        const t = getT();

        try {
            localStorage.setItem('qrmenu_lang', currentLang);
        } catch {
            // ignore
        }

        if (langBtnLabel) {
            langBtnLabel.textContent = LANG_SHORT_LABELS[currentLang] || 'TR · Türkçe';
        }
        langOptions.forEach((opt) => {
            opt.setAttribute('aria-checked', String(opt.dataset.lang === currentLang));
        });
        document.documentElement.lang = currentLang;
        document.documentElement.dir = t.dir || 'ltr';

        const pageType = document.body.dataset.pageType || 'index';
        const activeSlug = document.body.dataset.activeSlug || '';

        const allTabSpan = document.querySelector('[data-i18n="allTab"] span');
        if (allTabSpan && t.allTab) allTabSpan.textContent = t.allTab;

        document.querySelectorAll('.category-chip[data-cat-slug]').forEach((chip) => {
            const slug = chip.dataset.catSlug;
            const span = chip.querySelector('.cat-label');
            if (span && t.categories && t.categories[slug]) {
                span.textContent = t.categories[slug];
            }
        });

        const heading = document.getElementById('pageMainHeading');
        if (heading) {
            if (pageType === 'index' && t.allHeading) {
                heading.textContent = t.allHeading;
            } else if (pageType === 'category' && activeSlug && t.categories && t.categories[activeSlug]) {
                heading.textContent = t.categories[activeSlug];
            }
        }

        if (searchInput) {
            const ph = pageType === 'category' ? t.searchPlaceholderCat : t.searchPlaceholder;
            if (ph) {
                searchInput.placeholder = ph;
                searchInput.setAttribute('aria-label', ph);
            }
        }

        const hintEl = document.getElementById('menuHint');
        if (hintEl && t.hintPrefix) {
            hintEl.textContent = '';
            hintEl.append(document.createTextNode(t.hintPrefix + ' '));
            const strong = document.createElement('strong');
            strong.textContent = t.hintStrong;
            hintEl.append(strong, document.createTextNode(t.hintSuffix || ''));
        }

        allergenBtns.forEach((btn) => {
            const key = btn.dataset.allergenFilter;
            if (t.filters && t.filters[key]) {
                btn.textContent = t.filters[key];
            }
        });

        for (const card of cards) {
            const pid = card.dataset.productId;
            const catSlug = card.dataset.catSlug;
            const translatedProd = t.products && t.products[pid];
            const translatedCat = t.categories && t.categories[catSlug];

            if (translatedProd) {
                const titleEl = card.querySelector('.card-title');
                const descEl = card.querySelector('.card-desc');
                const imgEl = card.querySelector('img');
                if (titleEl) titleEl.textContent = translatedProd[0];
                if (descEl) descEl.textContent = translatedProd[1];
                if (imgEl) imgEl.alt = translatedProd[0];
                card.dataset.shareTitle = translatedProd[0];
            }

            if (translatedCat) {
                const catTag = card.querySelector('.category-tag');
                if (catTag) catTag.textContent = translatedCat;
            }

            card.querySelectorAll('[data-allergen-key]').forEach((pill) => {
                const aKey = pill.dataset.allergenKey;
                if (t.allergens && t.allergens[aKey]) {
                    pill.textContent = t.allergens[aKey];
                }
            });

            const pName = translatedProd ? translatedProd[0] : (card.dataset.shareTitle || '');
            const pDesc = translatedProd ? translatedProd[1] : '';
            const cName = translatedCat || '';
            card.dataset.search = `${pName} ${pDesc} ${cName}`;
        }

        const emptyTitle = document.getElementById('emptySearchTitle');
        const emptyDesc = document.getElementById('emptySearchDesc');
        if (emptyTitle && t.emptySearchTitle) emptyTitle.textContent = t.emptySearchTitle;
        if (emptyDesc && t.emptySearchDesc) emptyDesc.textContent = t.emptySearchDesc;
        if (clearBtn && t.clearFilters) clearBtn.textContent = t.clearFilters;

        const copyBtnEl = document.getElementById('copyShareLinkBtn');
        const waBtnEl = document.getElementById('whatsappShareLink');
        if (copyBtnEl && t.copyLink) copyBtnEl.textContent = t.copyLink;
        if (waBtnEl && t.shareWa) waBtnEl.textContent = t.shareWa;

        const footerContact = document.getElementById('footerContactLabel');
        const footerUpdated = document.getElementById('footerUpdatedLabel');
        const footerAdmin = document.getElementById('footerAdminLink');
        if (footerContact && t.contactLabel) footerContact.textContent = t.contactLabel;
        if (footerUpdated && t.updatedLabel) footerUpdated.textContent = t.updatedLabel;
        if (footerAdmin && t.adminLink) footerAdmin.textContent = t.adminLink;

        updateTableBadge();
        applyFilters();
    };

    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }

    allergenBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            activeAllergen = btn.dataset.allergenFilter || 'all';
            allergenBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
            applyFilters();
        });
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (searchInput) searchInput.value = '';
            activeAllergen = 'all';
            allergenBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.allergenFilter === 'all')));
            applyFilters();
            if (searchInput) searchInput.focus();
        });
    }

    if (langBtn && langMenu) {
        const positionLangMenu = () => {
            const rect = langBtn.getBoundingClientRect();
            const menuWidth = 185;
            const left = Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12));
            langMenu.style.top = `${rect.bottom + 8}px`;
            langMenu.style.left = `${left}px`;
        };

        const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
        if (supportsPopover) {
            langMenu.addEventListener('toggle', (e) => {
                const isOpen = e.newState === 'open';
                langBtn.setAttribute('aria-expanded', String(isOpen));
                if (isOpen) positionLangMenu();
            });
        } else {
            langMenu.removeAttribute('popover');
            langMenu.hidden = true;
            langMenu.style.position = 'fixed';
            langBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const willOpen = langMenu.hidden;
                langMenu.hidden = !willOpen;
                langMenu.classList.toggle('is-open', willOpen);
                langBtn.setAttribute('aria-expanded', String(willOpen));
                if (willOpen) positionLangMenu();
            });
            document.addEventListener('click', (e) => {
                if (!langMenu.hidden && !langMenu.contains(e.target) && e.target !== langBtn) {
                    langMenu.hidden = true;
                    langMenu.classList.remove('is-open');
                    langBtn.setAttribute('aria-expanded', 'false');
                }
            });
        }

        window.addEventListener('resize', () => {
            if (langBtn.getAttribute('aria-expanded') === 'true') positionLangMenu();
        }, { passive: true });

        langOptions.forEach((opt) => {
            opt.addEventListener('click', () => {
                applyLanguage(opt.dataset.lang || 'tr');
                if (supportsPopover && typeof langMenu.hidePopover === 'function') {
                    langMenu.hidePopover();
                } else {
                    langMenu.hidden = true;
                    langMenu.classList.remove('is-open');
                    langBtn.setAttribute('aria-expanded', 'false');
                }
            });
        });
    }

    // Initialize language (URL ?lang= > localStorage > Turkish default)
    let savedLang = 'tr';
    try {
        savedLang = urlParams.get('lang') || localStorage.getItem('qrmenu_lang') || 'tr';
    } catch {
        savedLang = urlParams.get('lang') || 'tr';
    }
    applyLanguage(dict[savedLang] ? savedLang : 'tr');

    // 3. Long-press (1.5 seconds) product share dialog (Copy Link + WhatsApp + real share stats)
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
            const t = getT();
            const title = card.dataset.shareTitle || 'Menü Ürünü';
            const price = card.dataset.sharePrice ? `${card.dataset.sharePrice}₺` : '';
            const relUrl = card.dataset.shareUrl || `#${card.id || ''}`;
            const fullUrl = new URL(relUrl, window.location.href).href;

            if (shareTitleEl) shareTitleEl.textContent = title;
            if (shareSubEl) {
                const sub = t.shareSub || 'Bağlantıyı kopyalayın veya WhatsApp\'tan gönderin';
                shareSubEl.textContent = price ? `${price} · ${sub}` : sub;
            }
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
                const t = getT();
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

                if (ok) {
                    trackMetric('shares');
                }

                if (copyStatusEl) {
                    clearTimeout(statusTimer);
                    copyStatusEl.textContent = ok
                        ? (t.copied || 'Link kopyalandı!')
                        : (t.copyFailed || 'Kopyalanamadı, lütfen bağlantıyı seçip kopyalayın.');
                    copyStatusEl.style.color = ok ? '#1F7A4D' : '#B9382C';
                    statusTimer = setTimeout(() => {
                        copyStatusEl.textContent = '';
                    }, 2500);
                }
            });
        }

        if (waLink) {
            waLink.addEventListener('click', () => {
                trackMetric('shares');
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
