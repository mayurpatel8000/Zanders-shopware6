import template from './sw-cms-el-config-alternative-products-slider.html.twig';

const { Component, Mixin } = Shopware;

Component.register('sw-cms-el-config-alternative-products-slider', {
    template,

    mixins: [
        Mixin.getByName('cms-element'),
    ],

    computed: {
        productSourceOptions() {
            return [
                { id: 'cross_selling', name: this.$tc('sw-cms.elements.alternativeProductsSlider.config.sourceCrossSelling') },
                { id: 'product_stream', name: this.$tc('sw-cms.elements.alternativeProductsSlider.config.sourceProductStream') },
                { id: 'manual_selection', name: this.$tc('sw-cms.elements.alternativeProductsSlider.config.sourceManual') },
                { id: 'category', name: this.$tc('sw-cms.elements.alternativeProductsSlider.config.sourceCategory') },
            ];
        },
    },

    created() {
        this.createdComponent();
    },

    methods: {
        createdComponent() {
            this.initElementConfig('alternative-products-slider');
        },
    },
});

