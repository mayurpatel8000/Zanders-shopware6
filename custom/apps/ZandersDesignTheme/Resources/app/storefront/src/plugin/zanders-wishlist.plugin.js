import { showStorefrontAlert } from '../helper/storefront-alert';

function getWishlistStorageKey() {
    return `wishlist-${window.salesChannelId || ''}`;
}

function getLocalWishlist() {
    try {
        const raw = localStorage.getItem(getWishlistStorageKey());
        return raw ? JSON.parse(raw) : {};
    } catch (e) {
        return {};
    }
}

function saveLocalWishlist(products) {
    try {
        if (!products || Object.keys(products).length === 0) {
            localStorage.removeItem(getWishlistStorageKey());
        } else {
            localStorage.setItem(getWishlistStorageKey(), JSON.stringify(products));
        }
    } catch (e) {}
}

function updateBadge(count) {
    const badges = document.querySelectorAll('#wishlist-basket, .header-wishlist-badge');
    badges.forEach((badge) => {
        badge.innerHTML = count > 0 ? count : '';
    });

    const liveArea = document.querySelector('#wishlist-basket-live-area');
    if (liveArea) {
        const tmpl = liveArea.getAttribute('data-wishlist-live-area-text') || 'You have %counter% wishlist items';
        liveArea.innerHTML = `<p>${tmpl.replace('%counter%', count)}</p>`;
    }
}

function syncButtonState(btn, isAdded) {
    btn.classList.toggle('product-wishlist-added', isAdded);
    btn.classList.toggle('is-wishlist', isAdded);
    btn.classList.toggle('product-wishlist-not-added', !isAdded);
    btn.classList.remove('product-wishlist-loading');
}

export function syncAllWishlistButtons() {
    const products = getLocalWishlist();
    const buttons = document.querySelectorAll('.product-wishlist-btn');
    buttons.forEach((btn) => {
        let pid = btn.getAttribute('data-product-id');
        if (!pid) {
            const cls = btn.className.match(/product-wishlist-([a-f0-9]{32})/);
            if (cls) pid = cls[1];
        }
        if (pid) {
            syncButtonState(btn, Boolean(products[pid]));
        }
    });
    updateBadge(Object.keys(products).length);
}

export function initZandersWishlist() {
    const tplRoot = document.getElementById('zanders-alert-templates');
    const msgAdded = (tplRoot && tplRoot.getAttribute('data-wishlist-added')) || 'Product added to wishlist.';
    const msgRemoved = (tplRoot && tplRoot.getAttribute('data-wishlist-removed')) || 'Product removed from wishlist.';

    syncAllWishlistButtons();

    document.addEventListener(
        'click',
        (e) => {
            const btn = e.target.closest('.product-wishlist-btn');
            if (!btn) return;

            let pid = btn.getAttribute('data-product-id');
            if (!pid) {
                const cls = btn.className.match(/product-wishlist-([a-f0-9]{32})/);
                if (cls) pid = cls[1];
            }
            if (!pid) return;

            e.preventDefault();
            e.stopPropagation();

            const products = getLocalWishlist();
            const willBeAdded = !products[pid];

            if (willBeAdded) {
                products[pid] = new Date().toISOString();
            } else {
                delete products[pid];
            }

            saveLocalWishlist(products);

            const matchingBtns = document.querySelectorAll(
                `.product-wishlist-${pid}, [data-product-id="${pid}"].product-wishlist-btn`
            );
            matchingBtns.forEach((b) => syncButtonState(b, willBeAdded));

            updateBadge(Object.keys(products).length);
            showStorefrontAlert(willBeAdded ? msgAdded : msgRemoved, willBeAdded ? 'success' : 'info');

            if (window.customerLoggedInState) {
                const optStr = btn.getAttribute('data-add-to-wishlist-options');
                const opt = optStr ? JSON.parse(optStr) : null;
                if (opt && opt.router) {
                    const url = willBeAdded ? opt.router.add.path : opt.router.remove.path;
                    fetch(url, {
                        method: 'POST',
                        headers: {
                            'X-Requested-With': 'XMLHttpRequest',
                            'Content-Type': 'application/json',
                        },
                    }).catch(() => {});
                }
            }

            try {
                const basket = document.querySelector('#wishlist-basket');
                if (basket && window.PluginManager) {
                    const storage = window.PluginManager.getPluginInstanceFromElement(basket, 'WishlistStorage');
                    if (storage && storage.$emitter) {
                        storage.$emitter.publish(willBeAdded ? 'Wishlist/onProductAdded' : 'Wishlist/onProductRemoved', {
                            products,
                            productId: pid,
                        });
                    }
                }
            } catch (err) {}
        },
        true
    );

    window.addEventListener('storage', (e) => {
        if (e.key === getWishlistStorageKey()) {
            syncAllWishlistButtons();
        }
    });

    const target = document.querySelector('main') || document.body;
    if (target && typeof MutationObserver !== 'undefined') {
        const observer = new MutationObserver(() => syncAllWishlistButtons());
        observer.observe(target, { childList: true, subtree: true });
    }
}
