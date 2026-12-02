<?php declare(strict_types=1);

namespace Zanders\BackOrder\Migration;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Migration\MigrationStep;

class Migration1764675000CreateBackOrderTable extends MigrationStep
{
    public function getCreationTimestamp(): int
    {
        return 1764675000;
    }

    public function update(Connection $connection): void
    {
        $connection->executeStatement('
            CREATE TABLE IF NOT EXISTS `zanders_back_order_subscription` (
                `id` BINARY(16) NOT NULL,
                `product_id` BINARY(16) NOT NULL,
                `customer_id` BINARY(16) NULL,
                `sales_channel_id` BINARY(16) NOT NULL,
                `email` VARCHAR(255) NOT NULL,
                `requested_qty` INT NOT NULL DEFAULT 1,
                `type` VARCHAR(32) NOT NULL DEFAULT \'notify\',
                `status` VARCHAR(32) NOT NULL DEFAULT \'pending\',
                `notified_at` DATETIME(3) NULL,
                `created_at` DATETIME(3) NOT NULL,
                `updated_at` DATETIME(3) NULL,
                PRIMARY KEY (`id`),
                KEY `idx.zbo_product_status` (`product_id`, `status`),
                KEY `idx.zbo_customer` (`customer_id`),
                KEY `idx.zbo_email_product` (`email`, `product_id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ');
    }

    public function updateDestructive(Connection $connection): void
    {
    }
}
