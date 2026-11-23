import './component';
import './config';
import './preview';

Shopware.Service('cmsService').registerCmsElement({
    name: 'alternative-products-slider',
    label: 'sw-cms.elements.alternativeProductsSlider.label',
    component: 'sw-cms-el-alternative-products-slider',
    configComponent: 'sw-cms-el-config-alternative-products-slider',
    previewComponent: 'sw-cms-el-preview-alternative-products-slider',
    defaultConfig: {
        title: {
            source: 'static',
            value: 'ALTERNATIVE PRODUCTS',
        },
        productSource: {
            source: 'static',
            value: 'cross_selling',
        },
        productStreamId: {
            source: 'static',
            value: null,
        },
        products: {
            source: 'static',
            value: [],
        },
        limit: {
            source: 'static',
            value: 16,
        },
        hideOutOfStock: {
            source: 'static',
            value: false,
        },
    },
});

