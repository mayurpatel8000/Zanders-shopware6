export function initZandersWishlistPage() {
    if (!document.querySelector('.zanders-wishlist-panel')) return;

    const COMMENT_PREFIX = 'zanders_wishlist_comment_';
    const QTY_PREFIX = 'zanders_wishlist_qty_';

    function showFeedback(msg, isError) {
        const box = document.getElementById('zandersWishlistFeedback');
        if (!box) return;
        box.textContent = msg;
        box.classList.remove('d-none', 'alert-success', 'alert-warning');
        box.classList.add(isError ? 'alert-warning' : 'alert-success');
    }

    function syncHiddenQty(productId, qtyVal) {
        const card = document.querySelector('[data-wishlist-item-col="true"][data-product-id="' + productId + '"]');
        if (card) {
            const singleHidden = card.querySelector('.zanders-wishlist-qty-hidden');
            if (singleHidden) singleHidden.value = qtyVal;
        }
        const bulkHidden = document.querySelector('[data-bulk-qty-for="' + productId + '"]');
        if (bulkHidden) bulkHidden.value = qtyVal;
    }

    function restoreSavedState() {
        document.querySelectorAll('.zanders-wishlist-comment[data-wishlist-comment-id]').forEach((el) => {
            const id = el.getAttribute('data-wishlist-comment-id');
            try {
                const saved = localStorage.getItem(COMMENT_PREFIX + id);
                if (saved !== null) el.value = saved;
            } catch (e) {}
        });

        document.querySelectorAll('.zanders-wishlist-qty-input[id^="wishlist-qty-"]').forEach((q) => {
            const pid = q.id.replace('wishlist-qty-', '');
            try {
                const savedQty = localStorage.getItem(QTY_PREFIX + pid);
                if (savedQty !== null && parseInt(savedQty, 10) > 0) {
                    q.value = savedQty;
                    syncHiddenQty(pid, savedQty);
                }
            } catch (e2) {}
        });
    }

    document.addEventListener('input', (e) => {
        const commentEl = e.target.closest('.zanders-wishlist-comment[data-wishlist-comment-id]');
        if (commentEl) {
            try {
                localStorage.setItem(COMMENT_PREFIX + commentEl.getAttribute('data-wishlist-comment-id'), commentEl.value);
            } catch (err) {}
            return;
        }

        const qtyEl = e.target.closest('.zanders-wishlist-qty-input[id^="wishlist-qty-"]');
        if (qtyEl) {
            const pid = qtyEl.id.replace('wishlist-qty-', '');
            syncHiddenQty(pid, qtyEl.value);
            try {
                localStorage.setItem(QTY_PREFIX + pid, qtyEl.value);
            } catch (err2) {}
        }
    });

    document.addEventListener('click', (e) => {
        const editBtn = e.target.closest('[data-wishlist-edit-comment]');
        if (editBtn) {
            const id = editBtn.getAttribute('data-wishlist-edit-comment');
            const textarea = document.querySelector('.zanders-wishlist-comment[data-wishlist-comment-id="' + id + '"]');
            if (textarea) {
                textarea.focus();
                try {
                    localStorage.setItem(COMMENT_PREFIX + id, textarea.value);
                } catch (err) {}
            }
            return;
        }

        const updateBtn = e.target.closest('[data-zanders-wishlist-update="true"]');
        if (updateBtn) {
            e.preventDefault();
            document.querySelectorAll('.zanders-wishlist-comment[data-wishlist-comment-id]').forEach((area) => {
                try {
                    localStorage.setItem(COMMENT_PREFIX + area.getAttribute('data-wishlist-comment-id'), area.value);
                } catch (err) {}
            });
            document.querySelectorAll('.zanders-wishlist-qty-input[id^="wishlist-qty-"]').forEach((q) => {
                const pid = q.id.replace('wishlist-qty-', '');
                syncHiddenQty(pid, q.value);
                try {
                    localStorage.setItem(QTY_PREFIX + pid, q.value);
                } catch (err2) {}
            });
            showFeedback('Wishlist quantities and comments have been updated.', false);
            return;
        }

        const shareBtn = e.target.closest('[data-zanders-wishlist-share="true"]');
        if (shareBtn) {
            const lines = ['My Zanders Wish List (' + window.location.href + '):', ''];
            document.querySelectorAll('[data-wishlist-item-col="true"]').forEach((c) => {
                lines.push('- ' + c.getAttribute('data-product-name') + ' (Item #: ' + c.getAttribute('data-product-sku') + ') - ' + c.getAttribute('data-product-url'));
            });
            const summary = lines.join('\n');
            const textEl = document.getElementById('zandersShareWishlistText');
            const mailEl = document.getElementById('zandersShareWishlistMailto');
            const copiedEl = document.getElementById('zandersShareWishlistCopied');
            if (textEl) textEl.value = summary;
            if (mailEl) mailEl.href = 'mailto:?subject=' + encodeURIComponent('My Zanders Wish List') + '&body=' + encodeURIComponent(summary);
            if (copiedEl) copiedEl.classList.add('d-none');
            return;
        }

        const viewBtn = e.target.closest('[data-wishlist-view]');
        if (viewBtn) {
            const mode = viewBtn.getAttribute('data-wishlist-view');
            const grid = document.querySelector('.zanders-wishlist-grid');
            document.querySelectorAll('[data-wishlist-view]').forEach((b) => {
                b.classList.toggle('is-active', b.getAttribute('data-wishlist-view') === mode);
            });
            if (grid) {
                grid.classList.toggle('is-view-list', mode === 'list');
            }
            return;
        }

        const oosBtn = e.target.closest('[data-zanders-wishlist-hide-oos="true"]');
        if (oosBtn) {
            const hiding = oosBtn.getAttribute('aria-pressed') !== 'true';
            oosBtn.setAttribute('aria-pressed', hiding ? 'true' : 'false');
            oosBtn.textContent = hiding ? 'SHOW ALL ITEMS' : 'HIDE OUT OF STOCK ITEMS';
            document.querySelectorAll('[data-wishlist-item-col="true"]').forEach((item) => {
                if (item.getAttribute('data-in-stock') !== '1') {
                    item.classList.toggle('d-none', hiding);
                }
            });
        }
    });

    document.addEventListener('submit', (e) => {
        const addAllForm = e.target.closest('#zandersWishlistAddAllForm');
        if (!addAllForm) return;
        const btn = document.getElementById('zandersWishlistAddAllBtn');
        const count = btn ? parseInt(btn.getAttribute('data-in-stock-count') || '0', 10) : 0;
        if (count <= 0) {
            e.preventDefault();
            e.stopPropagation();
            showFeedback('There are no in-stock items in your wishlist to add to cart.', true);
            return;
        }
        document.querySelectorAll('.zanders-wishlist-qty-input[id^="wishlist-qty-"]').forEach((q) => {
            syncHiddenQty(q.id.replace('wishlist-qty-', ''), q.value);
        });
    }, true);

    const copyBtn = document.getElementById('zandersShareWishlistCopyBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const textEl = document.getElementById('zandersShareWishlistText');
            const copiedEl = document.getElementById('zandersShareWishlistCopied');
            if (textEl && navigator.clipboard) {
                navigator.clipboard.writeText(textEl.value).then(() => {
                    if (copiedEl) copiedEl.classList.remove('d-none');
                });
            } else if (textEl) {
                textEl.select();
                document.execCommand('copy');
                if (copiedEl) copiedEl.classList.remove('d-none');
            }
        });
    }

    restoreSavedState();

    if (window.MutationObserver) {
        const observer = new MutationObserver(restoreSavedState);
        const container = document.querySelector('.zanders-wishlist-panel');
        if (container) {
            observer.observe(container, { childList: true, subtree: true });
        }
    }
}
