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
        // Notify all users about low stock
        $users = User::all();

        foreach ($users as $user) {
            $user->notify(new LowStockNotification($this->product));
        }

        // Log the notification
        Log::info("Low stock notification sent to all users for product: {$this->product->name}, Stock: {$this->product->stock_quantity}");
    }
}
