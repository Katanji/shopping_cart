import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Button, Card, Toast } from 'flowbite-react';
import { HiCheck, HiX } from 'react-icons/hi';
import AppLayout from '@/Layouts/AppLayout';

export default function Index({ auth, products }) {
    const { flash } = usePage().props;
    const [addingToCart, setAddingToCart] = useState(null);
    const [showSuccess, setShowSuccess] = useState(false);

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
                onFinish: () => {
                    setAddingToCart(null);
                    setShowSuccess(true);
                },
            }
        );
    };

    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => setShowSuccess(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [showSuccess]);

    return (
        <AppLayout>
            <Head title="Products" />

            {/* Flash Messages */}
            {flash?.success && (
                <div className="fixed top-4 right-4 z-50 max-w-md">
                    <Toast>
                        <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-500">
                            <HiCheck className="h-5 w-5" />
                        </div>
                        <div className="ml-3 text-sm font-normal">
                            {flash.success}
                        </div>
                        <Toast.Toggle />
                    </Toast>
                </div>
            )}

            {flash?.error && (
                <div className="fixed top-4 right-4 z-50 max-w-md">
                    <Toast>
                        <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-500">
                            <HiX className="h-5 w-5" />
                        </div>
                        <div className="ml-3 text-sm font-normal">
                            {flash.error}
                        </div>
                        <Toast.Toggle />
                    </Toast>
                </div>
            )}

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
                                            disabled={addingToCart === product.id}
                                        >
                                            {addingToCart === product.id ? 'Adding...' : 'Add to Cart'}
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
