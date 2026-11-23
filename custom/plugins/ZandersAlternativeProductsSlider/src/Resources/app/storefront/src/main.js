import AlternativeProductsSliderPlugin from './plugin/alternative-products-slider.plugin';

const PluginManager = window.PluginManager;
if (PluginManager) {
    PluginManager.register('AlternativeProductsSlider', AlternativeProductsSliderPlugin, '[data-alternative-products-slider]');
}

// Fallback auto-initialization
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-alternative-products-slider]').forEach((el) => {
        if (!el._altSliderPlugin) {
            const plugin = new AlternativeProductsSliderPlugin();
            plugin.el = el;
            plugin.init();
            el._altSliderPlugin = plugin;
        }
    });
});

