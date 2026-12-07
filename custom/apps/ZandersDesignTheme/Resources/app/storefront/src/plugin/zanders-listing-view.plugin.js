export function initZandersListingView() {
    if (!document.querySelector('.modes-mode[data-view-mode]') && !document.querySelector('.cms-listing-row')) {
        return;
    }

    const STORAGE_KEY = 'zanders_listing_view';
    const VALID_MODES = ['grid', 'list', 'simple'];

    function getActiveMode() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved && VALID_MODES.indexOf(saved) !== -1) {
                return saved;
            }
        } catch (e) {}
        return 'grid';
    }

    function applyMode(mode) {
        document.querySelectorAll('.modes-mode[data-view-mode]').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-view-mode') === mode);
        });

        document.querySelectorAll('.cms-listing-row').forEach((row) => {
            row.classList.remove('is-view-grid', 'is-view-list', 'is-view-simple');
            row.classList.add('is-view-' + mode);
        });
    }

    function setActiveMode(mode) {
        if (VALID_MODES.indexOf(mode) === -1) mode = 'grid';
        try {
            localStorage.setItem(STORAGE_KEY, mode);
        } catch (e) {}
        applyMode(mode);
    }

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.modes-mode[data-view-mode]');
        if (!btn) return;
        e.preventDefault();
        const mode = btn.getAttribute('data-view-mode');
        if (mode) {
            setActiveMode(mode);
        }
    });

    applyMode(getActiveMode());

    if (window.MutationObserver) {
        const observer = new MutationObserver((mutations) => {
            const shouldReapply = mutations.some((m) =>
                Array.from(m.addedNodes || []).some(
                    (node) => node.nodeType === 1 && (node.classList.contains('cms-listing-row') || (node.querySelector && node.querySelector('.cms-listing-row')))
                )
            );
            if (shouldReapply) {
                applyMode(getActiveMode());
            }
        });

        const target = document.querySelector('.zanders-listing-main-column') || document.body;
        observer.observe(target, { childList: true, subtree: true });
    }
}
