<?php declare(strict_types=1);

namespace Zanders\BackOrder\Service;

use Shopware\Core\Content\Mail\Service\AbstractMailService;
use Shopware\Core\Content\Product\ProductEntity;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsFilter;
use Shopware\Core\System\SystemConfig\SystemConfigService;
use Zanders\BackOrder\Core\Content\BackOrder\BackOrderSubscriptionCollection;

class BackInStockNotifierService
{
    public function __construct(
        private readonly EntityRepository $subscriptionRepository,
        private readonly EntityRepository $productRepository,
        private readonly AbstractMailService $mailService,
        private readonly SystemConfigService $systemConfigService
    ) {
    }

    public function notifyForProduct(string $productId, Context $context): int
    {
        $productCriteria = new Criteria([$productId]);
        /** @var ProductEntity|null $product */
        $product = $this->productRepository->search($productCriteria, $context)->first();
        if ($product === null || (int) $product->getAvailableStock() <= 0) {
            return 0;
        }

        $criteria = new Criteria();
        $criteria->addFilter(new EqualsFilter('productId', $productId));
        $criteria->addFilter(new EqualsFilter('status', 'pending'));

        /** @var BackOrderSubscriptionCollection $subscriptions */
        $subscriptions = $this->subscriptionRepository->search($criteria, $context)->getEntities();
        if ($subscriptions->count() === 0) {
            return 0;
        }

        $notifiedUpdates = [];
        $now = (new \DateTimeImmutable())->format('Y-m-d H:i:s.v');
        $productName = (string) ($product->getTranslation('name') ?? $product->getProductNumber());
        $senderEmail = (string) ($this->systemConfigService->get('core.basicInformation.email') ?: 'noreply@gzanders.com');
        $senderName = (string) ($this->systemConfigService->get('core.basicInformation.shopName') ?: 'Zanders Sporting Goods');

        foreach ($subscriptions as $subscription) {
            $recipientEmail = $subscription->getEmail();
            if ($recipientEmail !== '') {
                try {
                    $this->mailService->send([
                        'recipients' => [$recipientEmail => $recipientEmail],
                        'senderName' => $senderName,
                        'senderEmail' => $senderEmail,
                        'salesChannelId' => $subscription->getSalesChannelId(),
                        'subject' => sprintf('%s is back in stock', $productName),
                        'contentPlain' => sprintf(
                            "Good news! %s (Item #: %s) is now back in stock at %s.",
                            $productName,
                            $product->getProductNumber(),
                            $senderName
                        ),
                        'contentHtml' => sprintf(
                            '<p>Good news! <strong>%s</strong> (Item #: %s) is now back in stock at %s.</p>',
                            htmlspecialchars($productName, \ENT_QUOTES),
                            htmlspecialchars($product->getProductNumber(), \ENT_QUOTES),
                            htmlspecialchars($senderName, \ENT_QUOTES)
                        ),
                    ], $context);
                } catch (\Throwable) {
                    // Do not fail stock updates if mail transport is unconfigured in dev
                }
            }

            $notifiedUpdates[] = [
                'id' => $subscription->getId(),
                'status' => 'notified',
                'notifiedAt' => $now,
            ];
        }

        if ($notifiedUpdates !== []) {
            $this->subscriptionRepository->update($notifiedUpdates, $context);
        }

        return \count($notifiedUpdates);
    }
}
