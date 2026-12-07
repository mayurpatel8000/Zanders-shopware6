export function initZandersProductFinder() {
    const wrapper = document.getElementById('zandersProductFinderWrapper');
    if (!wrapper) return;

    const backdrop = document.getElementById('zandersFinderBackdrop');
    const tabFirearms = document.getElementById('finderTabFirearms');
    const tabAmmo = document.getElementById('finderTabAmmo');
    const drawerFirearms = document.getElementById('firearmsFinderDrawer');
    const drawerAmmo = document.getElementById('ammoFinderDrawer');

    const allDrawers = [drawerFirearms, drawerAmmo].filter(Boolean);
    const allTabs = [tabFirearms, tabAmmo].filter(Boolean);

    function openDrawer(targetDrawer, activeTab) {
        allDrawers.forEach((drawer) => {
            if (drawer !== targetDrawer) {
                drawer.classList.remove('is-open');
                drawer.setAttribute('aria-hidden', 'true');
            }
        });
        allTabs.forEach((tab) => {
            tab.setAttribute('aria-expanded', tab === activeTab ? 'true' : 'false');
        });

        if (targetDrawer) {
            targetDrawer.classList.add('is-open');
            targetDrawer.setAttribute('aria-hidden', 'false');
            if (backdrop) {
                backdrop.classList.add('is-open');
            }
            document.body.classList.add('zanders-finder-open');
        }
    }

    function closeAllDrawers() {
        allDrawers.forEach((drawer) => {
            drawer.classList.remove('is-open');
            drawer.setAttribute('aria-hidden', 'true');
        });
        allTabs.forEach((tab) => {
            tab.setAttribute('aria-expanded', 'false');
        });
        if (backdrop) {
            backdrop.classList.remove('is-open');
        }
        document.body.classList.remove('zanders-finder-open');
    }

    if (tabFirearms && drawerFirearms) {
        tabFirearms.addEventListener('click', (e) => {
            e.preventDefault();
            if (drawerFirearms.classList.contains('is-open')) {
                closeAllDrawers();
            } else {
                openDrawer(drawerFirearms, tabFirearms);
            }
        });
    }

    if (tabAmmo && drawerAmmo) {
        tabAmmo.addEventListener('click', (e) => {
            e.preventDefault();
            if (drawerAmmo.classList.contains('is-open')) {
                closeAllDrawers();
            } else {
                openDrawer(drawerAmmo, tabAmmo);
            }
        });
    }

    if (backdrop) {
        backdrop.addEventListener('click', closeAllDrawers);
    }

    document.querySelectorAll('[data-finder-close]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            closeAllDrawers();
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' || e.keyCode === 27) {
            closeAllDrawers();
        }
    });

    allDrawers.forEach((drawer) => {
        const countEl = drawer.querySelector('.finder-matching-count');
        const baseCount = countEl ? parseInt(countEl.getAttribute('data-initial-count') || '1000', 10) : 1000;
        const resetBtn = drawer.querySelector('[data-finder-reset]');
        const selects = drawer.querySelectorAll('.finder-select');

        function updateCount() {
            if (!countEl) return;
            let selectedCount = 0;
            selects.forEach((sel) => {
                if (sel.value && sel.value.trim() !== '') {
                    selectedCount++;
                }
            });

            if (selectedCount === 0) {
                countEl.textContent = baseCount.toLocaleString();
            } else {
                const reductionFactor = Math.pow(0.35, selectedCount);
                const newCount = Math.max(1, Math.round(baseCount * reductionFactor));
                countEl.textContent = newCount.toLocaleString();
            }
        }

        selects.forEach((sel) => {
            sel.addEventListener('change', updateCount);
        });

        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                selects.forEach((sel) => {
                    sel.selectedIndex = 0;
                });
                updateCount();
            });
        }
    });
}
