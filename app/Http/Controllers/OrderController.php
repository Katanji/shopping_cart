<?php

namespace App\Http\Controllers;

use App\Jobs\LowStockNotificationJob;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    /**
     * Low stock threshold for notifications
     */
    const LOW_STOCK_THRESHOLD = 10;

    /**
     * Display user's orders.
     */
    public function index(Request $request): Response
    {
        $orders = Order::with('orderItems.product')
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
        ]);
    }

    /**
     * Create order from cart.
     */
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        $cartItems = CartItem::with('product')
            ->where('user_id', $user->id)
            ->get();

        if ($cartItems->isEmpty()) {
            return redirect()->back()->with('error', 'Your cart is empty.');
        }

        try {
            DB::beginTransaction();

            // Validate stock availability
            foreach ($cartItems as $item) {
                if ($item->product->stock_quantity < $item->quantity) {
                    DB::rollBack();
                    return redirect()->back()->with('error', "Insufficient stock for {$item->product->name}.");
                }
            }

            // Calculate total
            $total = $cartItems->sum(function ($item) {
                return $item->quantity * $item->product->price;
            });

            // Create order
            $order = Order::create([
                'user_id' => $user->id,
                'total_amount' => $total,
                'status' => 'pending',
            ]);

            // Create order items and update stock
            foreach ($cartItems as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    'price' => $item->product->price,
                ]);

                // Update product stock
                $product = $item->product;
                $product->stock_quantity -= $item->quantity;
                $product->save();

                // Check if low stock notification needed
                if ($product->stock_quantity < self::LOW_STOCK_THRESHOLD) {
                    LowStockNotificationJob::dispatch($product);
                }
            }

            // Clear cart
            CartItem::where('user_id', $user->id)->delete();

            DB::commit();

            return redirect()->route('orders.show', $order)->with('success', 'Order placed successfully!');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Failed to place order. Please try again.');
        }
    }

    /**
     * Show order details.
     */
    public function show(Order $order): Response
    {
        $this->authorize('view', $order);

        $order->load('orderItems.product');

        return Inertia::render('Orders/Show', [
            'order' => $order,
        ]);
    }
}
