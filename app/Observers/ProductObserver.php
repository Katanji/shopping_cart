<?php

namespace App\Observers;

use App\Jobs\LowStockNotificationJob;
use App\Models\Product;

class ProductObserver
{
    /**
     * Handle the Product "updated" event.
     */
    public function updated(Product $product): void
    {
        // Check if stock_quantity was changed
        if ($product->isDirty('stock_quantity')) {
            $this->checkLowStock($product);
        }
    }

    /**
     * Check if product stock crossed below threshold and trigger notification.
     */
    protected function checkLowStock(Product $product): void
    {
        $threshold = config('shop.low_stock_threshold', 10);
        $newStock = $product->stock_quantity;
        $oldStock = $product->getOriginal('stock_quantity');

        // Trigger notification if stock dropped below threshold
        // Only trigger if crossing the threshold (not already below)
        if ($newStock < $threshold && $oldStock >= $threshold) {
            LowStockNotificationJob::dispatch($product);
        }
    }
}
