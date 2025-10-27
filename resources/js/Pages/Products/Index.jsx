import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Card } from 'flowbite-react';
import AppLayout from '@/Layouts/AppLayout';

export default function Index({ auth, products }) {
    const [addingToCart, setAddingToCart] = useState(null);

    const addToCart = (productId) => {
        if (!auth.user) {
            router.visit(route('login'));
            return;
        }

        setAddingToCart(productId);
        router.post(
            route('cart.store'),
            { product_id: productId, quantity: 1 },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setAddingToCart(null);
                    // Reload cart count and products
                    router.reload({ only: ['cartItemsCount', 'products'] });
                },
                onError: () => {
                    setAddingToCart(null);
                },
            }
        );
    };

    return (
        <AppLayout>
            <Head title="Products" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Available Products
                        </h2>
                        <p className="mt-2 text-gray-600">
                            Browse our collection of products
                        </p>
                    </div>

                    {products.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">
                                No products available at the moment.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {products.map((product) => (
                                <Card key={product.id} className="max-w-sm !bg-white dark:!bg-white flex flex-col h-full">
                                    <div className="flex-1 flex flex-col">
                                        <h5 className="text-xl font-semibold tracking-tight text-gray-900">
                                            {product.name}
                                        </h5>
                                        <p className="text-sm text-gray-600 line-clamp-2 mb-4 flex-1">
                                            {product.description}
                                        </p>
                                    </div>
                                    <div className="mb-4">
                                        <div className="text-2xl font-bold text-gray-900 mb-1">
                                            ${parseFloat(product.price).toFixed(2)}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            {product.stock_quantity} in stock
                                        </div>
                                        {product.cart_quantity > 0 && (
                                            <div className="text-sm text-blue-600 font-medium">
                                                {product.cart_quantity} in cart
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            href={route('products.show', product.id)}
                                            className="flex-1"
                                        >
                                            <Button color="light" size="sm" className="w-full whitespace-nowrap">
                                                View Details
                                            </Button>
                                        </Link>
                                        <Button
                                            color="blue"
                                            size="sm"
                                            className="flex-1 whitespace-nowrap"
                                            onClick={() => addToCart(product.id)}
                                            disabled={addingToCart === product.id || product.cart_quantity >= product.stock_quantity}
                                        >
                                            {addingToCart === product.id
                                                ? 'Adding...'
                                                : product.cart_quantity >= product.stock_quantity
                                                    ? 'All in Cart'
                                                    : 'Add to Cart'}
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
