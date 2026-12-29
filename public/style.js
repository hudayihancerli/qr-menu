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

    // 3. Floating back-to-top button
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
