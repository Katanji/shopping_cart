<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
 */
class OrderController extends Controller
{
    public function __construct(
        protected OrderService $orderService
    ) {}

    /**
     * Display the authenticated user's order history.
     */
    public function index(Request $request): Response
    {
        $orders = $this->orderService->getUserOrders($request->user());

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
        ]);
    }

    /**
     * Create a new order from the user's shopping cart.
     */
    public function store(Request $request): RedirectResponse
    {
        try {
            $order = $this->orderService->createOrderFromCart($request->user());

            return redirect()
                ->route('orders.show', $order)
                ->with('success', 'Order placed successfully!');

        } catch (\Exception $e) {
            Log::error('Order creation failed', [
                'user_id' => $request->user()->id,
                'error' => $e->getMessage(),
            ]);

            return redirect()
                ->back()
                ->with('error', $e->getMessage());
        }
    }

    /**
     * Display the details of a specific order.
     */
    public function show(Request $request, Order $order): Response
    {
        // Authorization
        if ($order->user_id !== $request->user()->id) {
            abort(403, 'You are not authorized to view this order.');
        }

        // Load order relationships
        $order->load('orderItems.product');

        return Inertia::render('Orders/Show', [
            'order' => $order,
        ]);
    }
}
