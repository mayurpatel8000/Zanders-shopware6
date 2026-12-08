export function initZandersListingOos() {
    if (!document.querySelector('.zanders-oos-link') && !document.querySelector('.cms-listing-row')) {
        return;
    }

    const STORAGE_KEY = 'zanders_listing_hide_oos';
    let isOosHidden = false;

    try {
        isOosHidden = localStorage.getItem(STORAGE_KEY) === 'true';
    } catch (e) {}

    function applyOosFilter() {
        document.querySelectorAll('.zanders-oos-link').forEach((link) => {
            const hideLabel = link.getAttribute('data-label-hide') || 'Hide Out of Stock Items';
            const showLabel = link.getAttribute('data-label-show') || 'Show All Items';
            link.textContent = isOosHidden ? showLabel : hideLabel;
            link.setAttribute('aria-pressed', isOosHidden ? 'true' : 'false');
        });

        document.querySelectorAll('.cms-listing-col').forEach((col) => {
            const flag = col.querySelector('[data-available]');
            if (!flag) return;
            const avail = parseInt(flag.getAttribute('data-available') || '0', 10);
            col.classList.toggle('d-none', isOosHidden && avail <= 0);
        });
    }

    document.addEventListener('click', (e) => {
        const link = e.target.closest('.zanders-oos-link');
        if (!link) return;
        e.preventDefault();
        isOosHidden = !isOosHidden;
        try {
            localStorage.setItem(STORAGE_KEY, isOosHidden ? 'true' : 'false');
        } catch (err) {}
        applyOosFilter();
    });

    applyOosFilter();

    if (window.MutationObserver) {
        const observer = new MutationObserver((mutations) => {
            const shouldReapply = mutations.some((m) =>
                Array.from(m.addedNodes || []).some(
                    (node) => node.nodeType === 1 && (node.classList.contains('cms-listing-row') || (node.querySelector && node.querySelector('.cms-listing-row')))
                )
            );
            if (shouldReapply) {
                applyOosFilter();
            }
        });

        const target = document.querySelector('.zanders-listing-main-column') || document.body;
        observer.observe(target, { childList: true, subtree: true });
    }
}
