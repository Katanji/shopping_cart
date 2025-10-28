<?php

namespace App\Services;

use App\Events\OrderCreated;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class OrderService
{
    public function __construct(
        protected CartService $cartService
    ) {}

    /**
     * Create order from user's cart.
     * @throws Exception
     */
    public function createOrderFromCart(User $user): Order
    {
        $cartItems = $this->cartService->getCartItems($user);

        if ($cartItems->isEmpty()) {
            throw new Exception('Cannot create order from empty cart.');
        }

        return DB::transaction(function () use ($user, $cartItems) {
            // Validate stock for all items
            $this->validateCartStock($cartItems);

            // Calculate total
            $total = $this->cartService->calculateTotal($cartItems);

            // Create order
            $order = $this->createOrder($user, $total);

            // Process cart items
            $this->processCartItems($cartItems, $order);

            // Clear cart
            $this->cartService->clearCart($user);

            // Dispatch event
            event(new OrderCreated($order));

            return $order;
        });
    }

    /**
     * Get user's orders.
     */
    public function getUserOrders(User $user): Collection
    {
        return Order::with('orderItems.product')
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->get();
    }

    /**
     * Validate stock availability for all cart items.
     * @throws Exception
     */
    protected function validateCartStock(Collection $cartItems): void
    {
        foreach ($cartItems as $item) {
            if ($item->product->stock_quantity < $item->quantity) {
                throw new Exception(
                    "Insufficient stock for {$item->product->name}. " .
                    "Available: {$item->product->stock_quantity}, Requested: {$item->quantity}"
                );
            }
        }
    }

    /**
     * Create order record.
     */
    protected function createOrder(User $user, float $total): Order
    {
        return Order::create([
            'user_id' => $user->id,
            'total_amount' => $total,
            'status' => 'pending',
        ]);
    }

    /**
     * Process cart items and create order items.
     */
    protected function processCartItems(Collection $cartItems, Order $order): void
    {
        foreach ($cartItems as $cartItem) {
            // Create order item
            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $cartItem->product_id,
                'quantity' => $cartItem->quantity,
                'price' => $cartItem->product->price,
            ]);

            // Update product stock
            $product = $cartItem->product;
            $product->stock_quantity -= $cartItem->quantity;
            $product->save(); // This will trigger ProductObserver
        }
    }
}
