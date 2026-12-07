export function initZandersAgeVerificationModal() {
    const modal = document.getElementById('ageVerificationModal');
    if (!modal) return;

    const btnYes = document.getElementById('ageVerificationYes');
    const btnNo = document.getElementById('ageVerificationNo');

    function isAgeVerified() {
        if (window.location.search.indexOf('verified=1') !== -1) {
            return true;
        }
        try {
            if (localStorage.getItem('zanders_age_verified') === 'true') {
                return true;
            }
        } catch (e) {}

        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const c = cookies[i].trim();
            if (c.indexOf('zanders_age_verified=true') === 0) {
                return true;
            }
        }
        return false;
    }

    function closeModal() {
        modal.style.display = 'none';
        document.body.classList.remove('age-verification-modal-open');
        document.documentElement.classList.remove('age-verification-modal-open');
    }

    function openModal() {
        document.documentElement.classList.remove('zanders-age-verified');
        document.body.classList.add('age-verification-modal-open');
        document.documentElement.classList.add('age-verification-modal-open');
        modal.style.display = 'flex';
        if (btnYes) {
            btnYes.focus();
        }
    }

    if (isAgeVerified()) {
        document.documentElement.classList.add('zanders-age-verified');
        closeModal();
        return;
    }

    openModal();

    modal.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            if (e.shiftKey && document.activeElement === btnYes) {
                e.preventDefault();
                if (btnNo) btnNo.focus();
            } else if (!e.shiftKey && document.activeElement === btnNo) {
                e.preventDefault();
                if (btnYes) btnYes.focus();
            }
        }
    });

    if (btnYes) {
        btnYes.addEventListener('click', (e) => {
            e.preventDefault();
            try {
                localStorage.setItem('zanders_age_verified', 'true');
            } catch (err) {}
            const d = new Date();
            d.setTime(d.getTime() + (365 * 24 * 60 * 60 * 1000));
            document.cookie = 'zanders_age_verified=true; expires=' + d.toUTCString() + '; path=/; SameSite=Lax';

            document.documentElement.classList.add('zanders-age-verified');
            closeModal();
        });
    }

    if (btnNo) {
        btnNo.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'https://www.google.com';
        });
    }
}
