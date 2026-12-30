(() => {
    const STATS_NS = 'hudayihancerli-qrmenu';
    const isLocalHost =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';

    const visitsEl = document.getElementById('statVisits');
    const sharesEl = document.getElementById('statShares');
    const refreshBtn = document.getElementById('refreshStatsBtn');

    async function fetchAbacusMetric(metric) {
        const res = await fetch(`https://abacus.jasoncameron.dev/get/${STATS_NS}/${metric}`);
        if (res.status === 404) return 0;
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        return Number(data.value) || 0;
    }

    async function loadStats() {
        if (!visitsEl || !sharesEl) return;
        visitsEl.textContent = '...';
        sharesEl.textContent = '...';

        try {
            if (isLocalHost) {
                const res = await fetch('/api/stats');
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const data = await res.json();
                visitsEl.textContent = String(Number(data.visits) || 0);
                sharesEl.textContent = String(Number(data.shares) || 0);
            } else {
                const [visits, shares] = await Promise.all([
                    fetchAbacusMetric('visits'),
                    fetchAbacusMetric('shares')
                ]);
                visitsEl.textContent = String(visits);
                sharesEl.textContent = String(shares);
            }
        } catch {
            visitsEl.textContent = '0';
            sharesEl.textContent = '0';
        }
    }

    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadStats);
    }
    loadStats();

    // Masa QR Code Generator
    const tableInput = document.getElementById('tableNumberInput');
    const qrWrap = document.getElementById('qrPreviewWrap');
    const qrUrlEl = document.getElementById('qrTargetUrl');
    const pngBtn = document.getElementById('downloadQrPngBtn');
    const svgBtn = document.getElementById('downloadQrSvgBtn');
    const base = (document.body && document.body.dataset.base) || '';

    let latestSvgMarkup = '';
    let latestQrUrl = '';
    let latestTableLabel = 'genel';

    function buildTargetUrl() {
        const raw = tableInput ? tableInput.value.trim() : '';
        const u = new URL(`${base}/`, window.location.origin);
        if (raw) {
            u.searchParams.set('masa', raw);
            latestTableLabel = `masa-${raw}`;
        } else {
            latestTableLabel = 'genel';
        }
        return u.toString();
    }

    function renderQr() {
        if (!qrWrap || typeof window.qrcode !== 'function') return;
        latestQrUrl = buildTargetUrl();
        if (qrUrlEl) qrUrlEl.textContent = latestQrUrl;

        const qr = window.qrcode(0, 'M');
        qr.addData(latestQrUrl);
        qr.make();

        latestSvgMarkup = qr.createSvgTag({ cellSize: 5, margin: 3, scalable: true });
        qrWrap.innerHTML = latestSvgMarkup;
    }

    if (tableInput) {
        tableInput.addEventListener('input', renderQr);
    }
    renderQr();

    if (svgBtn) {
        svgBtn.addEventListener('click', () => {
            if (!latestSvgMarkup) return;
            const blob = new Blob([latestSvgMarkup], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `qr-menu-${latestTableLabel}.svg`;
            a.click();
            URL.revokeObjectURL(url);
        });
    }

    if (pngBtn) {
        pngBtn.addEventListener('click', () => {
            if (typeof window.qrcode !== 'function' || !latestQrUrl) return;
            const qr = window.qrcode(0, 'M');
            qr.addData(latestQrUrl);
            qr.make();

            const count = qr.getModuleCount();
            const cell = 10;
            const margin = 30;
            const size = count * cell + margin * 2;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, size, size);
            ctx.fillStyle = '#1C1613';

            for (let r = 0; r < count; r += 1) {
                for (let c = 0; c < count; c += 1) {
                    if (qr.isDark(r, c)) {
                        ctx.fillRect(margin + c * cell, margin + r * cell, cell, cell);
                    }
                }
            }

            const a = document.createElement('a');
            a.href = canvas.toDataURL('image/png');
            a.download = `qr-menu-${latestTableLabel}.png`;
            a.click();
        });
    }
})();
