<?php

namespace App\Services;

use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;

class CartService
{
    /**
     * Get user's cart items with stock information.
     */
    public function getCartItems(User $user): Collection
    {
        return CartItem::with('product')
            ->where('user_id', $user->id)
            ->get();
    }

    /**
     * Add product to cart or update quantity if already exists.
     * @throws Exception
     */
    public function addToCart(User $user, Product $product, int $quantity): CartItem
    {
        $this->validateStockAvailability($product, $quantity);

        $cartItem = CartItem::where('user_id', $user->id)
            ->where('product_id', $product->id)
            ->first();

        if ($cartItem) {
            return $this->updateQuantity($cartItem, $cartItem->quantity + $quantity);
        }

        return CartItem::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'quantity' => $quantity,
        ]);
    }

    /**
     * Update cart item quantity.
     * @throws Exception
     */
    public function updateQuantity(CartItem $cartItem, int $newQuantity): CartItem
    {
        // Only validate stock if increasing quantity
        if ($newQuantity > $cartItem->quantity) {
            $this->validateStockAvailability($cartItem->product, $newQuantity);
        }

        $cartItem->update(['quantity' => $newQuantity]);
        return $cartItem->fresh();
    }

    /**
     * Remove item from cart.
     */
    public function removeFromCart(CartItem $cartItem): bool
    {
        return $cartItem->delete();
    }

    /**
     * Calculate cart total.
     */
    public function calculateTotal(Collection $cartItems): float
    {
        return $cartItems->sum(function ($item) {
            return $item->quantity * $item->product->price;
        });
    }

    /**
     * Check if cart has stock issues.
     */
    public function hasStockIssues(Collection $cartItems): bool
    {
        return $cartItems->contains(function ($item) {
            return $item->quantity > $item->product->stock_quantity;
        });
    }

    /**
     * Clear user's cart.
     */
    public function clearCart(User $user): bool
    {
        return CartItem::where('user_id', $user->id)->delete();
    }

    /**
     * Validate stock availability.
     *
     * @throws Exception
     */
    protected function validateStockAvailability(Product $product, int $quantity): void
    {
        if ($product->stock_quantity < $quantity) {
            throw new Exception("Insufficient stock for {$product->name}. Available: {$product->stock_quantity}, Requested: {$quantity}");
        }
    }
}
