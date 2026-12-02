<?php declare(strict_types=1);

namespace Zanders\BackOrder\Service;

use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsAnyFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsFilter;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Sorting\FieldSorting;
use Shopware\Core\Framework\Uuid\Uuid;
use Zanders\BackOrder\Core\Content\BackOrder\BackOrderSubscriptionCollection;

class BackOrderService
{
    public function __construct(
        private readonly EntityRepository $subscriptionRepository
    ) {
    }

    public function subscribe(
        string $productId,
        string $salesChannelId,
        string $email,
        ?string $customerId,
        int $requestedQty = 1,
        string $type = 'notify',
        ?Context $context = null
    ): string {
        $ctx = $context ?? Context::createDefaultContext();
        $normalizedEmail = mb_strtolower(trim($email));
        $qty = max(1, $requestedQty);
        $subscriptionType = \in_array($type, ['back_order', 'notify'], true) ? $type : 'notify';

        $criteria = new Criteria();
        $criteria->addFilter(new EqualsFilter('productId', $productId));
        $criteria->addFilter(new EqualsFilter('email', $normalizedEmail));
        $criteria->addFilter(new EqualsFilter('status', 'pending'));
        $criteria->setLimit(1);

        $existing = $this->subscriptionRepository->search($criteria, $ctx)->first();
        if ($existing !== null) {
            $this->subscriptionRepository->update([
                [
                    'id' => $existing->getId(),
                    'customerId' => $customerId,
                    'requestedQty' => $qty,
                    'type' => $subscriptionType,
                ],
            ], $ctx);

            return $existing->getId();
        }

        $id = Uuid::randomHex();
        $this->subscriptionRepository->create([
            [
                'id' => $id,
                'productId' => $productId,
                'customerId' => $customerId,
                'salesChannelId' => $salesChannelId,
                'email' => $normalizedEmail,
                'requestedQty' => $qty,
                'type' => $subscriptionType,
                'status' => 'pending',
            ],
        ], $ctx);

        return $id;
    }

    public function unsubscribe(string $productId, ?string $email, ?string $customerId, ?Context $context = null): void
    {
        $ctx = $context ?? Context::createDefaultContext();
        $criteria = new Criteria();
        $criteria->addFilter(new EqualsFilter('productId', $productId));
        $criteria->addFilter(new EqualsFilter('status', 'pending'));

        if ($customerId !== null) {
            $criteria->addFilter(new EqualsFilter('customerId', $customerId));
        } elseif ($email !== null && $email !== '') {
            $criteria->addFilter(new EqualsFilter('email', mb_strtolower(trim($email))));
        } else {
            return;
        }

        $ids = $this->subscriptionRepository->searchIds($criteria, $ctx)->getIds();
        if ($ids === []) {
            return;
        }

        $updates = array_map(static fn (string $id): array => [
            'id' => $id,
            'status' => 'cancelled',
        ], $ids);

        $this->subscriptionRepository->update($updates, $ctx);
    }

    /**
     * @param string[] $productIds
     * @return string[]
     */
    public function getSubscribedProductIds(array $productIds, ?string $email, ?string $customerId, ?Context $context = null): array
    {
        if ($productIds === [] || ($customerId === null && ($email === null || $email === ''))) {
            return [];
        }

        $ctx = $context ?? Context::createDefaultContext();
        $criteria = new Criteria();
        $criteria->addFilter(new EqualsAnyFilter('productId', $productIds));
        $criteria->addFilter(new EqualsFilter('status', 'pending'));

        if ($customerId !== null) {
            $criteria->addFilter(new EqualsFilter('customerId', $customerId));
        } else {
            $criteria->addFilter(new EqualsFilter('email', mb_strtolower(trim((string) $email))));
        }

        /** @var BackOrderSubscriptionCollection $entities */
        $entities = $this->subscriptionRepository->search($criteria, $ctx)->getEntities();
        $result = [];
        foreach ($entities as $entity) {
            $result[$entity->getProductId()] = true;
        }

        return array_keys($result);
    }

    public function getCustomerSubscriptions(string $customerId, ?Context $context = null): BackOrderSubscriptionCollection
    {
        $ctx = $context ?? Context::createDefaultContext();
        $criteria = new Criteria();
        $criteria->addAssociation('product');
        $criteria->addAssociation('product.cover.media');
        $criteria->addFilter(new EqualsFilter('customerId', $customerId));
        $criteria->addSorting(new FieldSorting('createdAt', FieldSorting::DESCENDING));

        /** @var BackOrderSubscriptionCollection $collection */
        $collection = $this->subscriptionRepository->search($criteria, $ctx)->getEntities();

        return $collection;
    }
}
