import template from './sw-cms-el-alternative-products-slider.html.twig';
import './sw-cms-el-alternative-products-slider.scss';

const { Component, Mixin } = Shopware;

Component.register('sw-cms-el-alternative-products-slider', {
    template,

    mixins: [
        Mixin.getByName('cms-element'),
    ],

    computed: {
        sliderTitle() {
            return this.element?.config?.title?.value || 'ALTERNATIVE PRODUCTS';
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

