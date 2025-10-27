import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Button, Badge, Label, TextInput, Alert } from 'flowbite-react';
import AppLayout from '@/Layouts/AppLayout';

export default function Show({ auth, product }) {
    const [quantity, setQuantity] = useState(1);
    const [addingToCart, setAddingToCart] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);

    const addToCart = () => {
        if (!auth.user) {
            router.visit(route('login'));
            return;
        }

        setAddingToCart(true);
        setAddedToCart(false);
        router.post(
            route('cart.store'),
            { product_id: product.id, quantity },
            {
                preserveScroll: true,
                onFinish: () => {
                    setAddingToCart(false);
                    setAddedToCart(true);
                },
            }
        );
    };

    const handleQuantityChange = (e) => {
        const value = parseInt(e.target.value);
        if (value > 0 && value <= product.stock_quantity) {
            setQuantity(value);
        }
    };

    return (
        <AppLayout>
            <Head title={product.name} />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    {/* Back to Products Link */}
                    <div className="mb-6">
                        <Link
                            href={route('home')}
                            className="text-blue-600 hover:text-blue-500 font-medium"
                        >
                            ← Back to Products
                        </Link>
                    </div>

                    {/* Product Details */}
                    <div className="bg-white rounded-lg shadow p-8">
                        <div className="mb-4">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                {product.name}
                            </h1>
                            <Badge color="success" size="sm">
                                {product.stock_quantity} units in stock
                            </Badge>
                        </div>

                        <div className="mb-6">
                            <span className="text-4xl font-bold text-gray-900">
                                ${parseFloat(product.price).toFixed(2)}
                            </span>
                        </div>

                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-2">
                                Description
                            </h2>
                            <p className="text-gray-600">
                                {product.description}
                            </p>
                        </div>

                        {auth.user ? (
                            <>
                                {addedToCart && (
                                    <Alert color="success" className="mb-4">
                                        <div className="flex items-center justify-between">
                                            <span>
                                                <span className="font-semibold">Success!</span> {quantity} item(s) added to your cart.
                                            </span>
                                            <Link href={route('cart.index')}>
                                                <Button color="success" size="xs" className="ml-4">
                                                    View Cart
                                                </Button>
                                            </Link>
                                        </div>
                                    </Alert>
                                )}
                                <div className="flex gap-4 items-end">
                                    <div className="flex-shrink-0">
                                        <Label htmlFor="quantity" value="Quantity" className="mb-2 block" />
                                        <TextInput
                                            type="number"
                                            id="quantity"
                                            min="1"
                                            max={product.stock_quantity}
                                            value={quantity}
                                            onChange={handleQuantityChange}
                                            className="w-24"
                                        />
                                    </div>
                                    <Button
                                        color="blue"
                                        onClick={addToCart}
                                        disabled={addingToCart}
                                    >
                                        {addingToCart ? 'Adding to Cart...' : 'Add to Cart'}
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <p className="text-yellow-800">
                                    Please{' '}
                                    <Link
                                        href={route('login')}
                                        className="font-semibold underline hover:text-yellow-900"
                                    >
                                        log in
                                    </Link>{' '}
                                    to add items to your cart.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
