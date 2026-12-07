export function initZandersActiveFilter() {
    if (window.__zandersActiveFilterInit) return;
    window.__zandersActiveFilterInit = true;

    function getGroupName(panel, id) {
        if (!id) return '';
        const escaped = (window.CSS && CSS.escape) ? CSS.escape(id) : id;
        let input = document.getElementById(id)
            || (panel && panel.querySelector('[data-id="' + escaped + '"], [name="' + escaped + '"]'));
        if (!input && (id === 'min-price' || id === 'max-price')) {
            input = panel && panel.querySelector('.filter-range');
        }
        if (!input) return '';
        const item = input.closest('.filter-panel-item');
        if (!item) return '';
        const toggle = item.querySelector('.filter-panel-item-toggle');
        if (toggle) {
            const clone = toggle.cloneNode(true);
            clone.querySelectorAll('.filter-multi-select-count, .icon, svg').forEach((el) => el.remove());
            return clone.textContent.replace(/\s+/g, ' ').trim();
        }
        const boolLabel = item.querySelector('.filter-boolean-label');
        return boolLabel ? boolLabel.textContent.replace(/\s+/g, ' ').trim() : '';
    }

    function formatActiveFilters(container) {
        const panel = container.closest('.filter-panel') || document;
        container.querySelectorAll('.filter-active:not([data-zanders-formatted])').forEach((btn) => {
            btn.dataset.zandersFormatted = '1';
            btn.querySelectorAll('.visually-hidden, .sr-only').forEach((sr) => sr.remove());
            btn.childNodes.forEach((node) => {
                if (node.nodeType === 3 && node.textContent) {
                    node.textContent = node.textContent.replace(/^\s*Remove filter:\s*/i, '');
                }
            });
            const group = getGroupName(panel, btn.dataset.id);
            const currentText = btn.textContent.replace(/[×\s]+$/g, '').trim().toLowerCase();
            if (group && group.toLowerCase() !== currentText && !btn.querySelector('.filter-active-group')) {
                const groupEl = document.createElement('span');
                groupEl.className = 'filter-active-group';
                groupEl.textContent = group + ':';
                btn.insertBefore(groupEl, btn.firstChild);
            }
        });
        const resetAll = container.querySelector('.filter-reset-all:not([data-zanders-formatted])');
        if (resetAll) {
            resetAll.dataset.zandersFormatted = '1';
            resetAll.textContent = 'Clear All';
        }
    }

    document.querySelectorAll('.filter-panel-active-container').forEach((container) => {
        if (container.dataset.zandersObserved) return;
        container.dataset.zandersObserved = '1';
        formatActiveFilters(container);
        if (typeof MutationObserver !== 'undefined') {
            const observer = new MutationObserver(() => formatActiveFilters(container));
            observer.observe(container, { childList: true });
        }
    });
}
