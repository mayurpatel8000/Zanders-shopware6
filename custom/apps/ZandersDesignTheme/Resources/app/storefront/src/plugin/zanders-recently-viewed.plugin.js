const RECENTLY_VIEWED_KEY = 'zanders_recently_viewed';

function recordProductFromDataset() {
    const el = document.querySelector('[data-zanders-recently-viewed]');
    if (!el) return;

    try {
        const prod = JSON.parse(el.getAttribute('data-zanders-recently-viewed'));
        if (!prod || !prod.id) return;

        let stored = [];
        try {
            stored = JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY)) || [];
        } catch (e) {
            stored = [];
        }

        stored = stored.filter((item) => item && item.id !== prod.id);
        stored.unshift(prod);
        if (stored.length > 5) {
            stored = stored.slice(0, 5);
        }
        localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(stored));
    } catch (err) {}
}

function renderRecentlyViewed() {
    const container = document.getElementById('zanders-recently-viewed-list');
    if (!container) return;

    try {
        const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
        if (!raw) return;
        const list = JSON.parse(raw);
        if (!Array.isArray(list) || list.length === 0) return;

        container.innerHTML = '';
        list.slice(0, 5).forEach((item) => {
            if (!item || !item.name) return;
            const li = document.createElement('li');
            li.className = 'zanders-sidebar-recently-viewed-item';
            const a = document.createElement('a');
            a.className = 'zanders-sidebar-recently-viewed-link';
            a.href = item.url || '#';
            a.textContent = item.name.toUpperCase();
            a.title = item.name;
            li.appendChild(a);
            container.appendChild(li);
        });
    } catch (e) {}
}

export function initZandersRecentlyViewed() {
    recordProductFromDataset();
    renderRecentlyViewed();
}
