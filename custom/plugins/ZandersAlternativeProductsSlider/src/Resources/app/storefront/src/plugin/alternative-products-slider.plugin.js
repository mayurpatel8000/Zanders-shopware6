const BasePlugin = window.PluginBaseClass || class {
    constructor(el) {
        this.el = el;
        if (typeof this.init === 'function') {
            this.init();
        }
    }
};

export default class AlternativeProductsSliderPlugin extends BasePlugin {
    init() {
        if (!this.el || this.el._altSliderInitialized) {
            return;
        }
        this.el._altSliderInitialized = true;

        this.viewport = this.el.querySelector('.z-alt-slider-viewport');
        this.track = this.el.querySelector('[data-slider-track]');
        this.btnPrev = this.el.querySelector('[data-slider-prev]');
        this.btnNext = this.el.querySelector('[data-slider-next]');
        this.btnStockToggle = this.el.querySelector('[data-stock-toggle]');
        this.scrollbar = this.el.querySelector('[data-slider-scrollbar]');
        this.thumb = this.el.querySelector('[data-slider-thumb]');
        this.cards = this.el.querySelectorAll('.z-alt-slider-card-col');

        this.isOosHidden = this.el.getAttribute('data-hide-oos-default') === 'true';

        this.registerEvents();
        this.updateThumb();

        if (this.isOosHidden) {
            this.applyStockFilter();
        }
    }

    registerEvents() {
        if (this.btnNext && this.viewport) {
            this.btnNext.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.scrollByStep(1);
            });
        }

        if (this.btnPrev && this.viewport) {
            this.btnPrev.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.scrollByStep(-1);
            });
        }

        if (this.btnStockToggle) {
            this.btnStockToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.isOosHidden = !this.isOosHidden;
                this.applyStockFilter();
            });
        }

        if (this.viewport) {
            this.viewport.addEventListener('scroll', () => {
                this.updateThumb();
            }, { passive: true });

            this.registerDragScroll();
        }

        if (this.scrollbar && this.viewport) {
            this.registerScrollbarInteraction();
        }

        window.addEventListener('resize', () => {
            this.updateThumb();
        });

        window.addEventListener('load', () => {
            this.updateThumb();
        });
    }

    scrollByStep(direction) {
        if (!this.viewport) return;
        const distance = this.getScrollStep() * direction;
        const maxScroll = Math.max(0, this.viewport.scrollWidth - this.viewport.clientWidth);
        const target = Math.max(0, Math.min(maxScroll, this.viewport.scrollLeft + distance));

        if (typeof this.viewport.scrollTo === 'function') {
            this.viewport.scrollTo({ left: target, behavior: 'smooth' });
        } else {
            this.viewport.scrollLeft = target;
        }
    }

    registerScrollbarInteraction() {
        let isDraggingThumb = false;
        let dragStartX = 0;
        let dragStartScrollLeft = 0;

        const scrollToTrackClientX = (clientX, smooth = true) => {
            const rect = this.scrollbar.getBoundingClientRect();
            const maxScroll = this.viewport.scrollWidth - this.viewport.clientWidth;
            if (rect.width <= 0 || maxScroll <= 0) return;

            const thumbWidth = this.thumb ? this.thumb.getBoundingClientRect().width : 0;
            const usableTrack = Math.max(1, rect.width - thumbWidth);
            const offset = Math.max(0, Math.min(usableTrack, clientX - rect.left - (thumbWidth / 2)));
            const progress = offset / usableTrack;
            const targetScroll = progress * maxScroll;

            if (smooth && typeof this.viewport.scrollTo === 'function') {
                this.viewport.scrollTo({ left: targetScroll, behavior: 'smooth' });
            } else {
                this.viewport.scrollLeft = targetScroll;
            }
        };

        this.scrollbar.addEventListener('click', (e) => {
            if (e.target === this.thumb) return;
            scrollToTrackClientX(e.clientX, true);
        });

        if (this.thumb) {
            const onMove = (clientX) => {
                if (!isDraggingThumb) return;
                const rect = this.scrollbar.getBoundingClientRect();
                const thumbWidth = this.thumb.getBoundingClientRect().width;
                const usableTrack = Math.max(1, rect.width - thumbWidth);
                const maxScroll = Math.max(0, this.viewport.scrollWidth - this.viewport.clientWidth);
                const deltaX = clientX - dragStartX;
                const scrollDelta = (deltaX / usableTrack) * maxScroll;
                this.viewport.scrollLeft = Math.max(0, Math.min(maxScroll, dragStartScrollLeft + scrollDelta));
            };

            const endDrag = () => {
                if (!isDraggingThumb) return;
                isDraggingThumb = false;
                this.viewport.style.scrollBehavior = '';
                document.body.style.userSelect = '';
            };

            this.thumb.addEventListener('mousedown', (e) => {
                e.preventDefault();
                isDraggingThumb = true;
                dragStartX = e.clientX;
                dragStartScrollLeft = this.viewport.scrollLeft;
                this.viewport.style.scrollBehavior = 'auto';
                document.body.style.userSelect = 'none';
            });

            window.addEventListener('mousemove', (e) => onMove(e.clientX));
            window.addEventListener('mouseup', endDrag);

            this.thumb.addEventListener('touchstart', (e) => {
                if (!e.touches.length) return;
                isDraggingThumb = true;
                dragStartX = e.touches[0].clientX;
                dragStartScrollLeft = this.viewport.scrollLeft;
                this.viewport.style.scrollBehavior = 'auto';
            }, { passive: true });

            window.addEventListener('touchmove', (e) => {
                if (isDraggingThumb && e.touches.length) {
                    onMove(e.touches[0].clientX);
                }
            }, { passive: true });
            window.addEventListener('touchend', endDrag);
        }
    }

    registerDragScroll() {
        let isDown = false;
        let hasDragged = false;
        let startX = 0;
        let scrollLeft = 0;

        this.viewport.addEventListener('mousedown', (e) => {
            if (e.button !== 0 || e.target.closest('button, input, select, textarea, form')) {
                return;
            }
            isDown = true;
            hasDragged = false;
            startX = e.pageX;
            scrollLeft = this.viewport.scrollLeft;
            this.viewport.style.scrollBehavior = 'auto';
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            const walk = e.pageX - startX;
            if (Math.abs(walk) > 6) {
                hasDragged = true;
                this.viewport.classList.add('is-dragging');
                this.viewport.scrollLeft = scrollLeft - walk;
            }
        });

        window.addEventListener('mouseup', () => {
            if (!isDown) return;
            isDown = false;
            this.viewport.style.scrollBehavior = '';
            this.viewport.classList.remove('is-dragging');
            if (hasDragged) {
                setTimeout(() => { hasDragged = false; }, 50);
            }
        });

        this.viewport.addEventListener('click', (e) => {
            if (hasDragged) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
    }

    getScrollStep() {
        if (!this.viewport) return 300;
        const visibleCard = this.el.querySelector('.z-alt-slider-card-col:not(.is-hidden-stock)');
        if (visibleCard) {
            let gap = 20;
            if (this.track) {
                const trackStyle = window.getComputedStyle(this.track);
                const parsedGap = parseFloat(trackStyle.columnGap || trackStyle.gap || '20');
                if (!Number.isNaN(parsedGap)) {
                    gap = parsedGap;
                }
            }
            return visibleCard.offsetWidth + gap;
        }
        return this.viewport.clientWidth * 0.75;
    }

    applyStockFilter() {
        if (!this.cards) return;

        this.cards.forEach((card) => {
            const stock = parseInt(card.getAttribute('data-available') || '0', 10);
            if (this.isOosHidden && stock <= 0) {
                card.classList.add('is-hidden-stock');
            } else {
                card.classList.remove('is-hidden-stock');
            }
        });

        if (this.btnStockToggle) {
            this.btnStockToggle.textContent = this.isOosHidden ? 'SHOW ALL ITEMS' : 'HIDE OUT OF STOCK ITEMS';
            this.btnStockToggle.setAttribute('aria-pressed', this.isOosHidden ? 'true' : 'false');
        }

        window.requestAnimationFrame(() => this.updateThumb());
    }

    updateThumb() {
        if (!this.viewport || !this.thumb) return;

        const maxScroll = this.viewport.scrollWidth - this.viewport.clientWidth;
        if (maxScroll <= 1) {
            this.thumb.style.left = '0%';
            this.thumb.style.width = '100%';
            if (this.btnPrev) {
                this.btnPrev.style.opacity = '0.5';
                this.btnPrev.disabled = true;
            }
            if (this.btnNext) {
                this.btnNext.style.opacity = '0.5';
                this.btnNext.disabled = true;
            }
            return;
        }

        const atStart = this.viewport.scrollLeft <= 5;
        const atEnd = this.viewport.scrollLeft >= maxScroll - 5;

        if (this.btnPrev) {
            this.btnPrev.style.opacity = atStart ? '0.5' : '1';
            this.btnPrev.disabled = atStart;
        }
        if (this.btnNext) {
            this.btnNext.style.opacity = atEnd ? '0.5' : '1';
            this.btnNext.disabled = atEnd;
        }

        const visibleRatio = Math.max(0.15, Math.min(1, this.viewport.clientWidth / this.viewport.scrollWidth));
        const thumbWidthPercent = visibleRatio * 100;
        this.thumb.style.width = `${thumbWidthPercent}%`;

        const scrollProgress = Math.max(0, Math.min(1, this.viewport.scrollLeft / maxScroll));
        const maxLeftPercent = 100 - thumbWidthPercent;
        const thumbLeftPercent = scrollProgress * maxLeftPercent;
        this.thumb.style.left = `${thumbLeftPercent}%`;
    }
}
