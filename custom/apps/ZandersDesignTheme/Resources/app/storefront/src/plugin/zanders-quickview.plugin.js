import { syncAllWishlistButtons } from './zanders-wishlist.plugin';

function getOrCreateQuickviewModal(qvTitleText) {
    let modalEl = document.getElementById('zanders-quickview-modal');
    if (modalEl) return modalEl;

    modalEl = document.createElement('div');
    modalEl.id = 'zanders-quickview-modal';
    modalEl.className = 'modal fade quickview-modal';
    modalEl.setAttribute('tabindex', '-1');
    modalEl.setAttribute('aria-hidden', 'true');
    modalEl.innerHTML =
        '<div class="modal-dialog modal-dialog-centered modal-lg">' +
            '<div class="modal-content">' +
                '<div class="modal-header">' +
                    `<span class="quickview-modal-header-badge">${qvTitleText}</span>` +
                    '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>' +
                '</div>' +
                '<div class="modal-body position-relative p-0">' +
                    '<div class="quickview-loading-spinner text-center py-5">' +
                        '<div class="spinner-border text-danger" style="color: #991020 !important; width: 3rem; height: 3rem;" role="status">' +
                            '<span class="visually-hidden">Loading...</span>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>' +
        '</div>';
    document.body.appendChild(modalEl);

    modalEl.addEventListener('submit', (ev) => {
        const form = ev.target.closest('.quickview-buy-form');
        if (!form) return;
        const r = form.querySelector('input[name=redirectTo]');
        if (r && r.value === 'frontend.cart.offcanvas') {
            setTimeout(() => {
                const bs = window.bootstrap && window.bootstrap.Modal
                    ? window.bootstrap.Modal.getInstance(modalEl)
                    : null;
                if (bs) bs.hide();
            }, 400);
        }
    });

    return modalEl;
}

export function initZandersQuickview() {
    const tplRoot = document.getElementById('zanders-alert-templates');
    const qvTitleText = (tplRoot && tplRoot.getAttribute('data-quickview-title')) || 'Quick View';

    document.addEventListener(
        'click',
        (e) => {
            const btn = e.target.closest('.product-quickview-btn');
            if (!btn) return;

            e.preventDefault();
            e.stopPropagation();

            let url = btn.getAttribute('data-url') || btn.getAttribute('href');
            if (!url) {
                const pid = btn.getAttribute('data-product-id');
                if (pid) {
                    url = `/quickview/${pid}`;
                }
            }
            if (!url) return;

            const modalEl = getOrCreateQuickviewModal(qvTitleText);
            const modalBody = modalEl.querySelector('.modal-body');
            modalBody.innerHTML =
                '<div class="quickview-loading-spinner text-center py-5">' +
                    '<div class="spinner-border text-danger" style="color: #991020 !important; width: 3rem; height: 3rem;" role="status">' +
                        '<span class="visually-hidden">Loading...</span>' +
                    '</div>' +
                '</div>';

            const bsModal = window.bootstrap && window.bootstrap.Modal
                ? window.bootstrap.Modal.getOrCreateInstance(modalEl)
                : null;
            if (bsModal) {
                bsModal.show();
            } else {
                modalEl.classList.add('show');
                modalEl.style.display = 'block';
            }

            fetch(url, {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                },
            })
                .then((res) => {
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    return res.text();
                })
                .then((html) => {
                    const doc = new DOMParser().parseFromString(html, 'text/html');
                    const container = doc.querySelector('.zanders-quickview-container');
                    modalBody.innerHTML = container ? container.outerHTML : html;
                    if (window.PluginManager) {
                        window.PluginManager.initializePluginsInParentElement(modalBody);
                    }
                    syncAllWishlistButtons();
                })
                .catch(() => {
                    modalBody.innerHTML =
                        '<div class="alert alert-danger m-3">Unable to load product preview. Please try again.</div>';
                });
        },
        true
    );
}
