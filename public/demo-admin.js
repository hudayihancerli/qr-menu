(() => {
    const AUTH_KEY = 'qrmenu_demo_auth';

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

        const logoutBtn = document.getElementById('demoLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                sessionStorage.removeItem(AUTH_KEY);
                window.location.href = `${base}/`;
            });
        }
    }
})();
