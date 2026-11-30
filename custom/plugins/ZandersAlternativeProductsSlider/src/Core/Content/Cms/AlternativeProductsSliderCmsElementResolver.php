<?php declare(strict_types=1);

namespace Zanders\AlternativeProductsSlider\Core\Content\Cms;

use Shopware\Core\Content\Cms\Aggregate\CmsSlot\CmsSlotEntity;
use Shopware\Core\Content\Cms\DataResolver\CriteriaCollection;
use Shopware\Core\Content\Cms\DataResolver\Element\AbstractCmsElementResolver;
use Shopware\Core\Content\Cms\DataResolver\Element\ElementDataCollection;
use Shopware\Core\Content\Cms\DataResolver\ResolverContext\EntityResolverContext;
use Shopware\Core\Content\Cms\DataResolver\ResolverContext\ResolverContext;
use Shopware\Core\Content\Product\ProductCollection;
use Shopware\Core\Content\Product\SalesChannel\CrossSelling\AbstractProductCrossSellingRoute;
use Shopware\Core\Content\Product\SalesChannel\SalesChannelProductEntity;
use Shopware\Core\Content\ProductStream\Service\AbstractProductStreamBuilder;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsAnyFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\NotFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Sorting\FieldSorting;
use Shopware\Core\System\SalesChannel\Entity\SalesChannelRepository;
use Zanders\AlternativeProductsSlider\Core\Content\Cms\Struct\AlternativeProductsSliderStruct;

class AlternativeProductsSliderCmsElementResolver extends AbstractCmsElementResolver
{
    public const TYPE = 'alternative-products-slider';

    public function __construct(
        private readonly AbstractProductCrossSellingRoute $crossSellingLoader,
        private readonly SalesChannelRepository $productRepository,
        private readonly AbstractProductStreamBuilder $productStreamBuilder
    ) {
    }

    public function getType(): string
    {
        return self::TYPE;
    }

    public function collect(CmsSlotEntity $slot, ResolverContext $resolverContext): ?CriteriaCollection
    {
        $config = $slot->getFieldConfig();
        $sourceConfig = $config->get('productSource');
        $source = $sourceConfig ? $sourceConfig->getStringValue() : 'cross_selling';

        $limitConfig = $config->get('limit');
        $limit = $limitConfig ? (int) $limitConfig->getIntValue() : 16;
        if ($limit <= 0) {
            $limit = 16;
        }

        $criteriaCollection = new CriteriaCollection();

        if ($source === 'manual_selection') {
            $productsConfig = $config->get('products');
            $productIds = $productsConfig ? (array) $productsConfig->getArrayValue() : [];
            if (!empty($productIds)) {
                $criteria = new Criteria($productIds);
                $criteria->setLimit($limit);
                $this->addEssentialAssociations($criteria);
                $criteriaCollection->add('manual_products_' . $slot->getUniqueIdentifier(), SalesChannelProductEntity::class, $criteria);
            }
        } elseif ($source === 'product_stream') {
            $streamConfig = $config->get('productStreamId');
            $streamId = $streamConfig ? $streamConfig->getStringValue() : null;
            if ($streamId) {
                $criteria = new Criteria();
                try {
                    $this->productStreamBuilder->enrichCriteria(
                        $criteria,
                        $streamId,
                        $resolverContext->getSalesChannelContext()->getContext()
                    );
                    $criteria->setLimit($limit);
                    $this->addEssentialAssociations($criteria);
                    $criteriaCollection->add('stream_products_' . $slot->getUniqueIdentifier(), SalesChannelProductEntity::class, $criteria);
                } catch (\Throwable $e) {
                    // Ignore invalid or empty product stream
                }
            }
        }

        return $criteriaCollection->all() ? $criteriaCollection : null;
    }

    public function enrich(CmsSlotEntity $slot, ResolverContext $resolverContext, ElementDataCollection $result): void
    {
        $config = $slot->getFieldConfig();
        $salesChannelContext = $resolverContext->getSalesChannelContext();

        $struct = new AlternativeProductsSliderStruct();
        $slot->setData($struct);

        // Title config
        $titleConfig = $config->get('title');
        if ($titleConfig && $titleConfig->getStringValue()) {
            $struct->setTitle($titleConfig->getStringValue());
        }

        // Source config
        $sourceConfig = $config->get('productSource');
        $source = $sourceConfig ? $sourceConfig->getStringValue() : 'cross_selling';
        $struct->setSource($source);

        // Limit
        $limitConfig = $config->get('limit');
        $limit = $limitConfig ? (int) $limitConfig->getIntValue() : 16;
        if ($limit <= 0) {
            $limit = 16;
        }

        // Stock filter default
        $hideOosConfig = $config->get('hideOutOfStock');
        if ($hideOosConfig) {
            $struct->setHideOutOfStockDefault((bool) $hideOosConfig->getBoolValue());
        }

        // Resolve current product if on PDP
        $currentProduct = null;
        if ($resolverContext instanceof EntityResolverContext) {
            $entity = $resolverContext->getEntity();
            if ($entity instanceof SalesChannelProductEntity) {
                $currentProduct = $entity;
            }
        }

        $resolvedProducts = new ProductCollection();

        // 1. Source: Manual Selection
        if ($source === 'manual_selection') {
            $key = 'manual_products_' . $slot->getUniqueIdentifier();
            $products = $result->get($key);
            if ($products instanceof ProductCollection) {
                $resolvedProducts = $products;
            }
        }
        // 2. Source: Dynamic Product Stream
        elseif ($source === 'product_stream') {
            $key = 'stream_products_' . $slot->getUniqueIdentifier();
            $products = $result->get($key);
            if ($products instanceof ProductCollection) {
                $resolvedProducts = $products;
            }
        }
        // 3. Source: Cross-Selling (PDP context)
        elseif ($source === 'cross_selling' && $currentProduct) {
            try {
                $crossSellingCriteria = new Criteria();
                $crossSellingCriteria->setLimit($limit);
                $this->addEssentialAssociations($crossSellingCriteria);

                $crossSellings = $this->crossSellingLoader->load(
                    $currentProduct->getId(),
                    $resolverContext->getRequest(),
                    $salesChannelContext,
                    $crossSellingCriteria
                )->getResult();

                if ($crossSellings) {
                    foreach ($crossSellings as $crossSellingElement) {
                        $products = $crossSellingElement->getProducts();
                        if ($products) {
                            foreach ($products as $prod) {
                                if ($prod->getId() !== $currentProduct->getId()) {
                                    $resolvedProducts->add($prod);
                                }
                                if ($resolvedProducts->count() >= $limit) {
                                    break 2;
                                }
                            }
                        }
                    }
                }
            } catch (\Throwable $e) {
                // Silently fallback if cross-selling fails
            }
        }

        // 4. Category source or fallback when resolved products are empty
        if (($source === 'category' || $resolvedProducts->count() === 0) && $currentProduct && $currentProduct->getCategoryIds()) {
            try {
                $categoryIds = $currentProduct->getCategoryIds();
                $fallbackCriteria = new Criteria();
                $fallbackCriteria->addFilter(new EqualsAnyFilter('categoryIds', $categoryIds));
                $fallbackCriteria->addFilter(new NotFilter(NotFilter::CONNECTION_AND, [
                    new EqualsFilter('id', $currentProduct->getId()),
                ]));
                $fallbackCriteria->addSorting(new FieldSorting('sales', FieldSorting::DESCENDING));
                $fallbackCriteria->setLimit($limit);
                $this->addEssentialAssociations($fallbackCriteria);

                $categoryProducts = $this->productRepository->search($fallbackCriteria, $salesChannelContext)->getEntities();
                if ($categoryProducts instanceof ProductCollection && $categoryProducts->count() > 0) {
                    $resolvedProducts = $categoryProducts;
                }
            } catch (\Throwable $e) {
                // Ignore fallback exceptions
            }
        }

        $struct->setProducts($resolvedProducts);
    }

    private function addEssentialAssociations(Criteria $criteria): void
    {
        $criteria->addAssociation('cover.media');
        $criteria->addAssociation('media');
        $criteria->addAssociation('prices');
        $criteria->addAssociation('calculatedPrices');
        $criteria->addAssociation('manufacturer');
    }
}

