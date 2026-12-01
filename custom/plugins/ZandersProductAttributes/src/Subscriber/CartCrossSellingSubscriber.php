<?php declare(strict_types=1);

namespace Zanders\ProductAttributes\Subscriber;

use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\NotFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsAnyFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Sorting\FieldSorting;
use Shopware\Core\System\SalesChannel\Entity\SalesChannelRepository;
use Shopware\Storefront\Page\Checkout\Cart\CheckoutCartPageLoadedEvent;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

class CartCrossSellingSubscriber implements EventSubscriberInterface
{
    public function __construct(
        private readonly SalesChannelRepository $salesChannelProductRepository
    ) {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            CheckoutCartPageLoadedEvent::class => 'onCartPageLoaded',
        ];
    }

    public function onCartPageLoaded(CheckoutCartPageLoadedEvent $event): void
    {
        $page = $event->getPage();
        $cartProductIds = [];

        foreach ($page->getCart()->getLineItems() as $lineItem) {
            $referencedId = $lineItem->getReferencedId();
            if (\is_string($referencedId) && $referencedId !== '') {
                $cartProductIds[] = $referencedId;
            }
        }

        $criteria = new Criteria();
        $criteria->setLimit(12);
        $criteria->addAssociation('cover.media');
        $criteria->addAssociation('manufacturer');
        $criteria->addAssociation('prices');
        $criteria->addFilter(new EqualsFilter('active', true));
        $criteria->addSorting(new FieldSorting('createdAt', FieldSorting::DESCENDING));

        if ($cartProductIds !== []) {
            $criteria->addFilter(new NotFilter(NotFilter::CONNECTION_AND, [
                new EqualsAnyFilter('id', $cartProductIds),
            ]));
        }

        $products = $this->salesChannelProductRepository->search(
            $criteria,
            $event->getSalesChannelContext()
        );

        $page->addExtension('cartRecommendations', $products);
    }
}
