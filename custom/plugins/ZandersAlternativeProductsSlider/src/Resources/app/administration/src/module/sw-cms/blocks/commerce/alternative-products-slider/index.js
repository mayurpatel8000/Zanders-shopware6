import './component';
import './preview';

Shopware.Service('cmsService').registerCmsBlock({
    name: 'alternative-products-slider',
    label: 'sw-cms.blocks.commerce.alternativeProductsSlider.label',
    category: 'commerce',
    component: 'sw-cms-block-alternative-products-slider',
    previewComponent: 'sw-cms-preview-alternative-products-slider',
    defaultConfig: {
        marginBottom: '20px',
        marginTop: '20px',
        marginLeft: null,
        marginRight: null,
        sizingMode: 'boxed',
    },
    slots: {
        slider: 'alternative-products-slider',
    },
});

