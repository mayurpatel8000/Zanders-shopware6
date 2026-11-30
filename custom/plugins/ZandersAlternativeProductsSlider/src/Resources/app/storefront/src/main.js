import AlternativeProductsSliderPlugin from './plugin/alternative-products-slider.plugin';

const PluginManager = window.PluginManager;
if (PluginManager) {
    PluginManager.register('AlternativeProductsSlider', AlternativeProductsSliderPlugin, '[data-alternative-products-slider]');
}

function initAlternativeProductsSliders() {
    document.querySelectorAll('[data-alternative-products-slider]').forEach((el) => {
        if (el._altSliderInitialized) {
            return;
        }
        if (window.PluginManager && typeof window.PluginManager.getPluginInstanceFromElement === 'function') {
            const instance = window.PluginManager.getPluginInstanceFromElement(el, 'AlternativeProductsSlider');
            if (instance) {
                return;
            }
        }
        new AlternativeProductsSliderPlugin(el, {}, 'AlternativeProductsSlider');
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAlternativeProductsSliders);
} else {
    initAlternativeProductsSliders();
}
