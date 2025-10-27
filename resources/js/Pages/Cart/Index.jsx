import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { useState } from 'react';
import { Button, Card } from 'flowbite-react';

export default function Index({ auth, cartItems, hasStockIssues }) {
    const [updatingItem, setUpdatingItem] = useState(null);
    const [deletingItem, setDeletingItem] = useState(null);
    const [checkingOut, setCheckingOut] = useState(false);

    const updateQuantity = (cartItemId, newQuantity) => {
        if (newQuantity < 1) return;

        setUpdatingItem(cartItemId);
        router.patch(
            route('cart.update', cartItemId),
            { quantity: newQuantity },
            {
                preserveScroll: true,
                only: ['cartItems', 'hasStockIssues', 'total', 'cartItemsCount'],
                onFinish: () => setUpdatingItem(null),
            }
        );
    };

    const removeItem = (cartItemId) => {
        setDeletingItem(cartItemId);
        router.delete(route('cart.destroy', cartItemId), {
            only: ['cartItems', 'hasStockIssues', 'total', 'cartItemsCount'],
            onFinish: () => setDeletingItem(null),
        });
    };

    const checkout = () => {
        setCheckingOut(true);
        router.post(route('orders.store'), {}, {
            onFinish: () => setCheckingOut(false),
        });
    };

    const calculateTotal = () => {
        return cartItems.reduce((total, item) => {
            return total + parseFloat(item.product.price) * item.quantity;
        }, 0);
    };

    return (
        <AppLayout>
            <Head title="Shopping Cart" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {cartItems.length === 0 ? (
                        <Card className="!bg-white dark:!bg-white">
                            <div className="text-center py-8">
                                <p className="text-gray-500 text-lg mb-4">
                                    Your cart is empty
                                </p>
                                <Link href={route('home')}>
                                    <Button color="blue">
                                        Start Shopping
                                    </Button>
                                </Link>
                            </div>
                        </Card>
                    ) : (
                        <>
                            {hasStockIssues && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                                    <div className="flex items-start">
                                        <div className="flex-shrink-0">
                                            <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <div className="ml-3">
                                            <h3 className="text-sm font-medium text-red-800">
                                                Stock availability issues
                                            </h3>
                                            <div className="mt-2 text-sm text-red-700">
                                                <p>Some items in your cart exceed available stock. Please reduce quantities for highlighted items before proceeding to checkout.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div className="grid gap-6 lg:grid-cols-3">
                                {/* Cart Items */}
                                <div className="lg:col-span-2 space-y-4">
                                    {cartItems.map((item) => (
                                        <Card key={item.id} className={`!bg-white dark:!bg-white ${item.has_stock_issue ? 'border-2 border-red-500' : ''}`}>
                                        <div className="flex gap-4">
                                            <div className="flex-1">
                                                <Link
                                                    href={route('products.show', item.product.id)}
                                                    className="text-lg font-semibold text-gray-900 hover:text-blue-600"
                                                >
                                                    {item.product.name}
                                                </Link>
                                                <p className="text-gray-600 text-sm mt-1">
                                                    {item.product.description}
                                                </p>
                                                <p className="text-lg font-bold text-gray-900 mt-2">
                                                    ${parseFloat(item.product.price).toFixed(2)}
                                                </p>
                                                <p className={`text-sm mt-1 ${item.has_stock_issue ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                                                    Available stock: {item.product.stock_quantity}
                                                    {item.has_stock_issue && ' (insufficient!)'}
                                                </p>
                                            </div>
                                            <div className="flex flex-col justify-between items-end">
                                                <Button
                                                    color="failure"
                                                    size="xs"
                                                    onClick={() => removeItem(item.id)}
                                                    disabled={deletingItem === item.id}
                                                >
                                                    {deletingItem === item.id ? 'Removing...' : 'Remove'}
                                                </Button>
                                                <div className="flex items-center gap-2 mt-4">
                                                    <Button
                                                        size="xs"
                                                        color="gray"
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        disabled={item.quantity <= 1 || updatingItem === item.id}
                                                    >
                                                        -
                                                    </Button>
                                                    <span className="w-12 text-center font-semibold">
                                                        {item.quantity}
                                                    </span>
                                                    <Button
                                                        size="xs"
                                                        color="gray"
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        disabled={item.quantity >= item.product.stock_quantity || updatingItem === item.id}
                                                    >
                                                        +
                                                    </Button>
                                                </div>
                                                <p className="text-sm font-semibold text-gray-900 mt-2">
                                                    Subtotal: ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>

                            {/* Order Summary */}
                            <div className="lg:col-span-1">
                                <Card className="!bg-white dark:!bg-white">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                        Order Summary
                                    </h3>
                                    <div className="space-y-2 mb-4">
                                        <div className="flex justify-between text-gray-600">
                                            <span>Items:</span>
                                            <span>{cartItems.length}</span>
                                        </div>
                                        <div className="flex justify-between text-gray-600">
                                            <span>Total Quantity:</span>
                                            <span>
                                                {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="border-t border-gray-200 pt-4 mb-6">
                                        <div className="flex justify-between text-xl font-bold">
                                            <span>Total:</span>
                                            <span className="text-blue-600">
                                                ${calculateTotal().toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                    <Button
                                        color="blue"
                                        className="w-full"
                                        onClick={checkout}
                                        disabled={checkingOut || hasStockIssues}
                                    >
                                        {checkingOut ? 'Processing...' : 'Proceed to Checkout'}
                                    </Button>
                                    {hasStockIssues && (
                                        <p className="text-xs text-red-600 text-center mt-2">
                                            Please fix stock issues before checkout
                                        </p>
                                    )}
                                </Card>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
