<?php declare(strict_types=1);

namespace Zanders\BackOrder\Core\Content\BackOrder;

use Shopware\Core\Framework\DataAbstractionLayer\EntityCollection;

/**
 * @extends EntityCollection<BackOrderSubscriptionEntity>
 */
class BackOrderSubscriptionCollection extends EntityCollection
{
    protected function getExpectedClass(): string
    {
        return BackOrderSubscriptionEntity::class;
    }
}
