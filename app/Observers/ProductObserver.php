<?php

namespace App\Observers;

use App\Jobs\LowStockNotificationJob;
use App\Models\Product;

class ProductObserver
{
    /**
     * Low stock threshold
     */
    const LOW_STOCK_THRESHOLD = 10;

    /**
     * Handle the Product "updated" event.
     */
    public function updated(Product $product): void
    {
        // Check if stock_quantity was changed
        if ($product->isDirty('stock_quantity')) {
            $newStock = $product->stock_quantity;
            $oldStock = $product->getOriginal('stock_quantity');

            // Trigger notification if stock dropped below threshold
            // Only trigger if crossing the threshold (not already below)
            if ($newStock < self::LOW_STOCK_THRESHOLD && $oldStock >= self::LOW_STOCK_THRESHOLD) {
                LowStockNotificationJob::dispatch($product);
            }
        }
    }
}
