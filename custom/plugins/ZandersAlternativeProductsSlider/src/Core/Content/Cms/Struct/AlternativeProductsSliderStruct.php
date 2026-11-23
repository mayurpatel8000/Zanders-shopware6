<?php declare(strict_types=1);

namespace Zanders\AlternativeProductsSlider\Core\Content\Cms\Struct;

use Shopware\Core\Content\Product\ProductCollection;
use Shopware\Core\Framework\Struct\Struct;

class AlternativeProductsSliderStruct extends Struct
{
    protected string $title = 'ALTERNATIVE PRODUCTS';

    protected ?ProductCollection $products = null;

    protected int $total = 0;

    protected string $source = 'cross_selling';

    protected bool $hideOutOfStockDefault = false;

    public function getTitle(): string
    {
        return $this->title;
    }

    public function setTitle(string $title): void
    {
        $this->title = $title;
    }

    public function getProducts(): ?ProductCollection
    {
        return $this->products;
    }

    public function setProducts(?ProductCollection $products): void
    {
        $this->products = $products;
        $this->total = $products ? $products->count() : 0;
    }

    public function getTotal(): int
    {
        return $this->total;
    }

    public function setTotal(int $total): void
    {
        $this->total = $total;
    }

    public function getSource(): string
    {
        return $this->source;
    }

    public function setSource(string $source): void
    {
        $this->source = $source;
    }

    public function isHideOutOfStockDefault(): bool
    {
        return $this->hideOutOfStockDefault;
    }

    public function setHideOutOfStockDefault(bool $hideOutOfStockDefault): void
    {
        $this->hideOutOfStockDefault = $hideOutOfStockDefault;
    }

    public function getApiAlias(): string
    {
        return 'cms_alternative_products_slider';
    }
}

