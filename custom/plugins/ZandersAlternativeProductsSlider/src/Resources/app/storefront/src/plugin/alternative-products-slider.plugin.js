export default class AlternativeProductsSliderPlugin {
    init() {
        this.viewport = this.el.querySelector('.z-alt-slider-viewport');
        this.track = this.el.querySelector('[data-slider-track]');
        this.btnPrev = this.el.querySelector('[data-slider-prev]');
        this.btnNext = this.el.querySelector('[data-slider-next]');
        this.btnStockToggle = this.el.querySelector('[data-stock-toggle]');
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
            this.btnNext.addEventListener('click', () => {
                const distance = this.getScrollStep();
                this.viewport.scrollBy({ left: distance, behavior: 'smooth' });
            });
        }

        if (this.btnPrev && this.viewport) {
            this.btnPrev.addEventListener('click', () => {
                const distance = this.getScrollStep();
                this.viewport.scrollBy({ left: -distance, behavior: 'smooth' });
            });
        }

        if (this.btnStockToggle) {
            this.btnStockToggle.addEventListener('click', () => {
                this.isOosHidden = !this.isOosHidden;
                this.applyStockFilter();
            });
        }

        if (this.viewport) {
            this.viewport.addEventListener('scroll', () => {
                this.updateThumb();
            }, { passive: true });
        }

        window.addEventListener('resize', () => {
            this.updateThumb();
        });
    }

    getScrollStep() {
        if (!this.viewport) return 300;
        const visibleCard = this.el.querySelector('.z-alt-slider-card-col:not(.is-hidden-stock)');
        if (visibleCard) {
            return visibleCard.offsetWidth + 20;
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

        this.updateThumb();
    }

    updateThumb() {
        if (!this.viewport || !this.thumb) return;

        const maxScroll = this.viewport.scrollWidth - this.viewport.clientWidth;
        if (maxScroll <= 0) {
            this.thumb.style.left = '0%';
            this.thumb.style.width = '100%';
            if (this.btnPrev) this.btnPrev.style.opacity = '0.5';
            if (this.btnNext) this.btnNext.style.opacity = '0.5';
            return;
        }

        if (this.btnPrev) this.btnPrev.style.opacity = this.viewport.scrollLeft <= 5 ? '0.5' : '1';
        if (this.btnNext) this.btnNext.style.opacity = this.viewport.scrollLeft >= maxScroll - 5 ? '0.5' : '1';

        const visibleRatio = Math.max(0.15, Math.min(1, this.viewport.clientWidth / this.viewport.scrollWidth));
        const thumbWidthPercent = visibleRatio * 100;
        this.thumb.style.width = `${thumbWidthPercent}%`;

        const scrollProgress = Math.max(0, Math.min(1, this.viewport.scrollLeft / maxScroll));
        const maxLeftPercent = 100 - thumbWidthPercent;
        const thumbLeftPercent = scrollProgress * maxLeftPercent;
        this.thumb.style.left = `${thumbLeftPercent}%`;
    }
}

