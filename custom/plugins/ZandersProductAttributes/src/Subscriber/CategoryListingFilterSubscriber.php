<?php declare(strict_types=1);

namespace Zanders\ProductAttributes\Subscriber;

use Shopware\Core\Content\Product\Events\ProductListingCollectFilterEvent;
use Shopware\Core\Content\Product\SalesChannel\Listing\Filter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Aggregation\Metric\EntityAggregation;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsAnyFilter;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\Request;

class CategoryListingFilterSubscriber implements EventSubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        return [
            ProductListingCollectFilterEvent::class => 'onCollectFilters',
        ];
    }

    public function onCollectFilters(ProductListingCollectFilterEvent $event): void
    {
        $request = $event->getRequest();
        $ids = $this->getCategoryIds($request);

        $event->getFilters()->add(
            new Filter(
                'categories',
                $ids !== [],
                [new EntityAggregation('categories', 'product.categoriesRo.id', 'category')],
                new EqualsAnyFilter('product.categoriesRo.id', $ids),
                $ids
            )
        );
    }

    /**
     * @return list<string>
     */
    private function getCategoryIds(Request $request): array
    {
        $ids = $request->query->get('categories', '');
        if ($request->isMethod(Request::METHOD_POST)) {
            $ids = $request->request->get('categories', $ids);
        }

        if (\is_string($ids)) {
            $ids = explode('|', $ids);
        }

        /** @var list<non-falsy-string> $ids */
        return array_values(array_filter((array) $ids));
    }
}
