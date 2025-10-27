<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Jobs\LowStockNotificationJob;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Order Controller
 *
 * Handles all order-related operations including:
 * - Viewing order history
 * - Creating new orders from cart
 * - Displaying order details
 * - Managing stock and notifications
 */
class OrderController extends Controller
{
    /**
     * Stock threshold for triggering low stock notifications.
     */
    private const LOW_STOCK_THRESHOLD = 10;

    /**
     * Display the authenticated user's order history.
     *
     * Orders are returned with their items and product details,
     * sorted by creation date in descending order (newest first).
     *
     * @param Request $request The current request instance
     * @return Response Inertia response with orders data
     */
    public function index(Request $request): Response
    {
        $orders = Order::query()
            ->with('orderItems.product')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
        ]);
    }

    /**
     * Create a new order from the user's shopping cart.
     *
     * This process includes:
     * 1. Validating cart is not empty
     * 2. Checking stock availability for all items
     * 3. Creating the order record
     * 4. Creating order items
     * 5. Updating product stock quantities
     * 6. Dispatching low stock notifications if needed
     * 7. Clearing the user's cart
     *
     * All operations are wrapped in a database transaction to ensure data integrity.
     *
     * @param Request $request The current request instance
     * @return RedirectResponse Redirect to order details or back with error
     */
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        // Load cart items with product relationships
        $cartItems = $this->getCartItems($user->id);

        // Validate cart is not empty
        if ($cartItems->isEmpty()) {
            return $this->redirectWithError('Your cart is empty.');
        }

        try {
            DB::beginTransaction();

            // Validate stock availability for all items
            $this->validateStockAvailability($cartItems);

            // Calculate order total
            $total = $this->calculateTotal($cartItems);

            // Create the order
            $order = $this->createOrder($user->id, $total);

            // Process each cart item
            $this->processCartItems($cartItems, $order);

            // Clear the user's cart
            $this->clearCart($user->id);

            DB::commit();

            return redirect()
                ->route('orders.show', $order)
                ->with('success', 'Order placed successfully! 🎉');

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Order creation failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return $this->redirectWithError('Failed to place order. Please try again.');
        }
    }

    /**
     * Display the details of a specific order.
     *
     * Users can only view their own orders. Attempting to view
     * another user's order will result in a 403 Forbidden error.
     *
     * @param Request $request The current request instance
     * @param Order $order The order to display
     * @return Response Inertia response with order data
     */
    public function show(Request $request, Order $order): Response
    {
        // Ensure the order belongs to the authenticated user
        $this->authorizeOrderAccess($request->user()->id, $order);

        // Load order relationships
        $order->load('orderItems.product');

        return Inertia::render('Orders/Show', [
            'order' => $order,
        ]);
    }

    /**
     * Retrieve cart items for a specific user.
     *
     * @param int $userId The user's ID
     * @return Collection<CartItem> Collection of cart items with product data
     */
    private function getCartItems(int $userId): Collection
    {
        return CartItem::query()
            ->with('product')
            ->where('user_id', $userId)
            ->get();
    }

    /**
     * Validate that all cart items have sufficient stock.
     *
     * @param Collection<CartItem> $cartItems The cart items to validate
     * @return void
     * @throws \Exception If any item has insufficient stock
     */
    private function validateStockAvailability(Collection $cartItems): void
    {
        foreach ($cartItems as $item) {
            if ($item->product->stock_quantity < $item->quantity) {
                throw new \Exception(
                    "Insufficient stock for {$item->product->name}. " .
                    "Available: {$item->product->stock_quantity}, Requested: {$item->quantity}"
                );
            }
        }
    }

    /**
     * Calculate the total amount for cart items.
     *
     * @param Collection<CartItem> $cartItems The cart items
     * @return float The total amount
     */
    private function calculateTotal(Collection $cartItems): float
    {
        return $cartItems->sum(fn(CartItem $item) =>
            $item->quantity * $item->product->price
        );
    }

    /**
     * Create a new order record.
     *
     * @param int $userId The user's ID
     * @param float $total The order total amount
     * @return Order The created order
     */
    private function createOrder(int $userId, float $total): Order
    {
        return Order::create([
            'user_id' => $userId,
            'total_amount' => $total,
            'status' => 'pending',
        ]);
    }

    /**
     * Process cart items: create order items, update stock, and trigger notifications.
     *
     * @param Collection<CartItem> $cartItems The cart items to process
     * @param Order $order The order to attach items to
     * @return void
     */
    private function processCartItems(Collection $cartItems, Order $order): void
    {
        foreach ($cartItems as $item) {
            // Create order item
            $this->createOrderItem($order, $item);

            // Update product stock
            $this->updateProductStock($item);

            // Check and dispatch low stock notification if needed
            $this->checkLowStockAlert($item->product);
        }
    }

    /**
     * Create an order item record.
     *
     * @param Order $order The parent order
     * @param CartItem $cartItem The cart item to convert
     * @return OrderItem The created order item
     */
    private function createOrderItem(Order $order, CartItem $cartItem): OrderItem
    {
        return OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $cartItem->product_id,
            'quantity' => $cartItem->quantity,
            'price' => $cartItem->product->price,
        ]);
    }

    /**
     * Update product stock quantity.
     *
     * @param CartItem $cartItem The cart item containing product and quantity
     * @return void
     */
    private function updateProductStock(CartItem $cartItem): void
    {
        $product = $cartItem->product;
        $product->stock_quantity -= $cartItem->quantity;
        $product->save();
    }

    /**
     * Check if product stock is low and dispatch notification if needed.
     *
     * @param \App\Models\Product $product The product to check
     * @return void
     */
    private function checkLowStockAlert($product): void
    {
        if ($product->stock_quantity < self::LOW_STOCK_THRESHOLD) {
            LowStockNotificationJob::dispatch($product);
        }
    }

    /**
     * Clear all items from a user's cart.
     *
     * @param int $userId The user's ID
     * @return void
     */
    private function clearCart(int $userId): void
    {
        CartItem::where('user_id', $userId)->delete();
    }

    /**
     * Authorize that the user can access the given order.
     *
     * @param int $userId The user's ID
     * @param Order $order The order to check
     * @return void
     * @throws \Symfony\Component\HttpKernel\Exception\HttpException
     */
    private function authorizeOrderAccess(int $userId, Order $order): void
    {
        if ($order->user_id !== $userId) {
            abort(403, 'You are not authorized to view this order.');
        }
    }

    /**
     * Redirect back with an error message.
     *
     * @param string $message The error message
     * @return RedirectResponse
     */
    private function redirectWithError(string $message): RedirectResponse
    {
        return redirect()->back()->with('error', $message);
    }
}
