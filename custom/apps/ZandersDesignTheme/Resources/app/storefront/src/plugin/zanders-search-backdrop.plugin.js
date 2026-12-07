export function initZandersSearchBackdrop() {
    const headerSearch = document.querySelector('.header-search');
    if (!headerSearch) return;

    let backdrop = document.querySelector('.zanders-search-backdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'zanders-search-backdrop';
        backdrop.setAttribute('aria-hidden', 'true');
        document.body.appendChild(backdrop);
    }

    function syncSearchBackdrop() {
        const hasPopup = !!document.querySelector('.header-search .search-suggest .zanders-search-popup');
        document.body.classList.toggle('zanders-search-open', hasPopup);
    }

    function closeSearchPopup() {
        const suggest = document.querySelector('.header-search .search-suggest');
        if (suggest) {
            suggest.remove();
        }
        const input = document.getElementById('header-main-search-input');
        if (input) {
            input.blur();
        }
        document.body.classList.remove('zanders-search-open');
    }

    backdrop.addEventListener('click', closeSearchPopup);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.body.classList.contains('zanders-search-open')) {
            closeSearchPopup();
        }
    });

    document.addEventListener('click', (e) => {
        const closeBtn = e.target.closest('[data-zanders-search-close="true"]');
        if (!closeBtn) return;
        e.preventDefault();
        closeSearchPopup();
    });

    if (typeof MutationObserver !== 'undefined') {
        const observer = new MutationObserver(syncSearchBackdrop);
        observer.observe(headerSearch, { childList: true, subtree: true });
    }
    syncSearchBackdrop();
}
