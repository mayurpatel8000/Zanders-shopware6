<?php declare(strict_types=1);

namespace Zanders\BackOrder\Subscriber;

use Shopware\Core\Content\Product\ProductEvents;
use Shopware\Core\Framework\DataAbstractionLayer\Event\EntityWrittenEvent;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Zanders\BackOrder\Service\BackInStockNotifierService;

class ProductStockUpdatedSubscriber implements EventSubscriberInterface
{
    public function __construct(
        private readonly BackInStockNotifierService $notifierService
    ) {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            ProductEvents::PRODUCT_WRITTEN_EVENT => 'onProductWritten',
        ];
    }

    public function onProductWritten(EntityWrittenEvent $event): void
    {
        foreach ($event->getWriteResults() as $writeResult) {
            $payload = $writeResult->getPayload();
            $availableStock = $payload['availableStock'] ?? $payload['stock'] ?? null;
            if ($availableStock !== null && (int) $availableStock > 0) {
                $primaryKey = $writeResult->getPrimaryKey();
                $productId = \is_array($primaryKey) ? ($primaryKey['id'] ?? null) : $primaryKey;
                if (\is_string($productId) && $productId !== '') {
                    $this->notifierService->notifyForProduct($productId, $event->getContext());
                }
            }
        }
    }
}
