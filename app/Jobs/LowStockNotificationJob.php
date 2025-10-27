<?php

namespace App\Jobs;

use App\Models\Product;
use App\Models\User;
use App\Notifications\LowStockNotification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class LowStockNotificationJob implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public Product $product
    ) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // Get admin users (in production, use proper admin role/group)
        $admin = User::first();

        if ($admin) {
            $admin->notify(new LowStockNotification($this->product));
        }

        // Log the notification
        Log::info("Low stock notification sent for product: {$this->product->name}, Stock: {$this->product->stock_quantity}");
    }
}
