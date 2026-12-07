export function zandersRemoveCompareItem(btn, id) {
    if (!btn) return;
    const row = btn.closest('.zanders-sidebar-compare-item');
    if (row) {
        row.remove();
    }
    try {
        const key = 'zanders_compare_products';
        let list = JSON.parse(localStorage.getItem(key)) || [];
        list = list.filter((item) => item && item.id !== id);
        localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {}
}

export function zandersClearAllCompare(e) {
    if (e && e.preventDefault) e.preventDefault();
    const listElem = document.getElementById('zanders-sidebar-compare-list');
    if (listElem) {
        listElem.innerHTML = '<li class="zanders-sidebar-compare-empty p-3 text-center text-muted" style="font-size:12px;">No items to compare.</li>';
    }
    try {
        localStorage.removeItem('zanders_compare_products');
    } catch (err) {}
}

export function zandersOpenCompareModal(e) {
    if (e && e.preventDefault) e.preventDefault();
    const compareNowBtn = document.getElementById('zandersCompareNowBtn');
    if (compareNowBtn && compareNowBtn.getAttribute('href')) {
        window.location.href = compareNowBtn.getAttribute('href');
        return;
    }
    const basePrefix = window.location.pathname.indexOf('/public/') !== -1 || window.location.pathname === '/public'
        ? '/public'
        : '';
    window.location.href = basePrefix + '/compare';
}

export function initZandersCompareSidebar() {
    window.zandersRemoveCompareItem = zandersRemoveCompareItem;
    window.zandersClearAllCompare = zandersClearAllCompare;
    window.zandersOpenCompareModal = zandersOpenCompareModal;

    const container = document.getElementById('zanders-sidebar-compare-list');
    if (!container) return;

    try {
        const key = 'zanders_compare_products';
        const raw = localStorage.getItem(key);
        if (!raw) return;
        const list = JSON.parse(raw);
        if (!Array.isArray(list) || list.length === 0) return;

        container.innerHTML = '';
        list.forEach((item) => {
            if (!item || !item.name) return;
            const li = document.createElement('li');
            li.className = 'zanders-sidebar-compare-item';
            li.setAttribute('data-id', item.id || '');

            const a = document.createElement('a');
            a.className = 'zanders-sidebar-compare-link';
            a.href = item.url || '#';
            a.textContent = item.name.toUpperCase();
            a.title = item.name;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'zanders-sidebar-compare-remove';
            btn.setAttribute('aria-label', 'Remove item');
            btn.innerHTML = '&times;';
            btn.addEventListener('click', () => zandersRemoveCompareItem(btn, item.id));

            li.appendChild(a);
            li.appendChild(btn);
            container.appendChild(li);
        });
    } catch (e) {}
}
