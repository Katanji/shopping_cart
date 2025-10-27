<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * Display a listing of products.
     */
    public function index(Request $request): Response
    {
        $products = Product::where('stock_quantity', '>', 0)
            ->orderBy('created_at', 'desc')
            ->get();

        // Get cart quantities for current user
        $cartQuantities = [];
        if ($request->user()) {
            $cartQuantities = CartItem::where('user_id', $request->user()->id)
                ->pluck('quantity', 'product_id')
                ->toArray();
        }

        // Add cart quantity to each product
        $products->each(function ($product) use ($cartQuantities) {
            $product->cart_quantity = $cartQuantities[$product->id] ?? 0;
        });

        return Inertia::render('Products/Index', [
            'products' => $products,
        ]);
    }

    /**
     * Display the specified product.
     */
    public function show(Product $product): Response
    {
        return Inertia::render('Products/Show', [
            'product' => $product,
        ]);
    }
}
