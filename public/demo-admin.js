(() => {
    const AUTH_KEY = 'qrmenu_demo_auth';
    const DATA_KEY = 'qrmenu_demo_data';

    const loginForm = document.querySelector('form[data-demo-login="true"]');
    if (loginForm) {
        const base = loginForm.dataset.base || '';
        const errEl = document.getElementById('loginError');

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const userName = (loginForm.userName.value || '').trim();
            const userPass = loginForm.userPass.value || '';

            if (userName === 'admin' && userPass === 'admin123') {
                sessionStorage.setItem(AUTH_KEY, '1');
                window.location.href = `${base}/admin/`;
                return;
            }

            if (errEl) {
                errEl.textContent = 'Kullanıcı adı veya şifre hatalı. (Demo: admin / admin123)';
                errEl.hidden = false;
            }
        });
        return;
    }

    const adminBody = document.body;
    if (adminBody && adminBody.dataset.demoAdmin === 'true') {
        const base = adminBody.dataset.base || '';
        if (sessionStorage.getItem(AUTH_KEY) !== '1') {
            window.location.replace(`${base}/login/`);
            return;
        }

        const seedEl = document.getElementById('demoSeedData');
        const seed = seedEl ? JSON.parse(seedEl.textContent) : { categories: [], products: [] };

        const loadState = () => {
            try {
                const raw = localStorage.getItem(DATA_KEY);
                if (raw) return JSON.parse(raw);
            } catch {
                // ignore storage errors
            }
            return JSON.parse(JSON.stringify(seed));
        };

        const saveState = (state) => {
            try {
                localStorage.setItem(DATA_KEY, JSON.stringify(state));
            } catch {
                // ignore storage errors
            }
        };

        let state = loadState();
        const catBody = document.getElementById('categoriesTableBody');
        const prodBody = document.getElementById('productsTableBody');

        const escapeHtml = (str) =>
            String(str ?? '').replace(/[&<>"']/g, (ch) => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            })[ch]);

        const render = () => {
            if (catBody) {
                catBody.innerHTML = state.categories
                    .map(
                        (cat) => `
                        <tr>
                            <td>${escapeHtml(cat.categoryName)}</td>
                            <td><button type="button" class="delete" data-delete-cat="${escapeHtml(cat._id)}">Sil</button></td>
                        </tr>`
                    )
                    .join('');
            }
            if (prodBody) {
                prodBody.innerHTML = state.products
                    .map((item) => {
                        const catName =
                            item.productCategory && item.productCategory.categoryName
                                ? item.productCategory.categoryName
                                : 'Diğer';
                        return `
                        <tr>
                            <td>${escapeHtml(item.productName)}</td>
                            <td>${escapeHtml(item.productDescription)}</td>
                            <td>${escapeHtml(item.productPrice)}₺</td>
                            <td>${escapeHtml(catName)}</td>
                            <td><button type="button" class="delete" data-delete-prod="${escapeHtml(item._id)}">Sil</button></td>
                        </tr>`;
                    })
                    .join('');
            }
        };

        document.addEventListener('click', (e) => {
            const catBtn = e.target.closest('[data-delete-cat]');
            if (catBtn) {
                const id = catBtn.dataset.deleteCat;
                if (confirm('Bu kategoriyi ve içindeki ürünleri silmek istiyor musunuz?')) {
                    state.categories = state.categories.filter((c) => String(c._id) !== String(id));
                    state.products = state.products.filter(
                        (p) => String(p.productCategory && p.productCategory._id) !== String(id)
                    );
                    saveState(state);
                    render();
                }
                return;
            }

            const prodBtn = e.target.closest('[data-delete-prod]');
            if (prodBtn) {
                const id = prodBtn.dataset.deleteProd;
                if (confirm('Bu ürünü silmek istiyor musunuz?')) {
                    state.products = state.products.filter((p) => String(p._id) !== String(id));
                    saveState(state);
                    render();
                }
            }
        });

        const resetBtn = document.getElementById('demoResetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                localStorage.removeItem(DATA_KEY);
                state = JSON.parse(JSON.stringify(seed));
                render();
            });
        }

        const logoutBtn = document.getElementById('demoLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                sessionStorage.removeItem(AUTH_KEY);
                window.location.href = `${base}/`;
            });
        }

        render();
    }
})();
