export function initZandersCartPage() {
    const oosBtn = document.getElementById('btnCartCsHideOos');
    const grid = document.getElementById('zandersCartCsGrid');
    let isOosHidden = false;

    if (oosBtn && grid) {
        oosBtn.addEventListener('click', (e) => {
            e.preventDefault();
            isOosHidden = !isOosHidden;
            grid.querySelectorAll('.zanders-cs-col').forEach((card) => {
                const avail = parseInt(card.getAttribute('data-available') || '0', 10);
                card.classList.toggle('d-none', isOosHidden && avail <= 0);
            });
            oosBtn.textContent = isOosHidden ? 'SHOW ALL ITEMS' : 'HIDE OUT OF STOCK ITEMS';
        });
    }

    const csSection = document.querySelector('.zanders-cart-cross-selling-section');
    const csPrev = document.getElementById('btnCartCsPrev');
    const csNext = document.getElementById('btnCartCsNext');
    if (csSection && csPrev) {
        csPrev.addEventListener('click', () => {
            const nativePrev = csSection.querySelector('.product-slider-controls-prev');
            if (nativePrev) nativePrev.click();
        });
    }
    if (csSection && csNext) {
        csNext.addEventListener('click', () => {
            const nativeNext = csSection.querySelector('.product-slider-controls-next');
            if (nativeNext) nativeNext.click();
        });
    }

    const clearBtn = document.getElementById('btnZandersClearCart');
    if (clearBtn) {
        clearBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (!confirm('Are you sure you want to clear your shopping cart?')) return;
            const removeForms = Array.from(document.querySelectorAll('.zanders-cart-row form[action*="line-item/delete"], .zanders-cart-row form[action*="line-item.delete"]'));
            if (removeForms.length === 0) return;

            clearBtn.disabled = true;
            removeForms.reduce((p, form) => p.then(() => fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
            })), Promise.resolve()).then(() => {
                window.location.reload();
            }).catch(() => {
                removeForms[0].submit();
            });
        });
    }

    const updateBtn = document.getElementById('btnZandersUpdateCart');
    if (updateBtn) {
        updateBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const forms = Array.from(document.querySelectorAll('.zanders-qty-form'));
            if (forms.length === 0) return;

            updateBtn.disabled = true;
            forms.reduce((p, form) => p.then(() => fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
            })), Promise.resolve()).then(() => {
                window.location.reload();
            }).catch(() => {
                forms[0].submit();
            });
        });
    }
}
