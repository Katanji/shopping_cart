<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddToCartRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Models\CartItem;
use App\Models\Product;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(
        protected CartService $cartService
    ) {}

    /**
     * Display the user's shopping cart.
     */
    public function index(Request $request): Response
    {
        $cartItems = $this->cartService->getCartItems($request->user());

        // Check each item for stock availability
        $cartItems->each(function ($item) {
            $item->has_stock_issue = $item->quantity > $item->product->stock_quantity;
        });

        $total = $this->cartService->calculateTotal($cartItems);
        $hasStockIssues = $this->cartService->hasStockIssues($cartItems);

        return Inertia::render('Cart/Index', [
            'cartItems' => $cartItems,
            'total' => $total,
            'hasStockIssues' => $hasStockIssues,
        ]);
    }

    /**
     * Add a product to the cart.
     */
    public function store(AddToCartRequest $request): RedirectResponse
    {
        try {
            $product = Product::findOrFail($request->validated('product_id'));

            $this->cartService->addToCart(
                $request->user(),
                $product,
                $request->validated('quantity')
            );

            return back()->with('success', 'Product added to cart.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Update cart item quantity.
     */
    public function update(UpdateCartItemRequest $request, CartItem $cartItem): RedirectResponse
    {
        try {
            $this->cartService->updateQuantity(
                $cartItem,
                $request->validated('quantity')
            );

            return redirect()->route('cart.index')->with('success', 'Cart updated.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Remove item from cart.
     */
    public function destroy(Request $request, CartItem $cartItem): RedirectResponse
    {
        // Authorization handled in UpdateCartItemRequest
        if ($cartItem->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized action.');
        }

        $this->cartService->removeFromCart($cartItem);

        return redirect()->route('cart.index')->with('success', 'Item removed from cart.');
    }
}
