import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, Badge, Alert } from 'flowbite-react';

export default function Show({ auth, order }) {
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <AppLayout>
            <Head title={`Order #${order.id}`} />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8 space-y-6">
                    <Card className="!bg-white dark:!bg-white">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                    Order #{order.id}
                                </h3>
                                <p className="text-gray-600">
                                    Placed on {formatDate(order.created_at)}
                                </p>
                            </div>
                            <div className="text-right">
                                <Badge color="success" size="lg" className="mb-2">
                                    {order.status}
                                </Badge>
                                <p className="text-2xl font-bold text-blue-600">
                                    ${parseFloat(order.total_amount).toFixed(2)}
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-gray-200 pt-6">
                            <h4 className="text-lg font-semibold text-gray-900 mb-4">
                                Order Items
                            </h4>
                            <div className="space-y-4">
                                {order.order_items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex justify-between items-start p-4 border border-gray-200 rounded-lg"
                                    >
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
                                            <div className="mt-3 flex gap-4 text-sm">
                                                <span className="text-gray-600">
                                                    Price: <span className="font-medium text-gray-900">${parseFloat(item.price).toFixed(2)}</span>
                                                </span>
                                                <span className="text-gray-600">
                                                    Quantity: <span className="font-medium text-gray-900">{item.quantity}</span>
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-gray-900">
                                                ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-gray-200 mt-6 pt-6">
                            <div className="flex justify-end">
                                <div className="w-64 space-y-2">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Items:</span>
                                        <span>{order.order_items.length}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Total Quantity:</span>
                                        <span>
                                            {order.order_items.reduce((sum, item) => sum + item.quantity, 0)}
                                        </span>
                                    </div>
                                    <div className="border-t border-gray-200 pt-2">
                                        <div className="flex justify-between text-xl font-bold">
                                            <span>Total:</span>
                                            <span className="text-blue-600">
                                                ${parseFloat(order.total_amount).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Alert color="success">
                        <span className="font-medium">Thank you for your order!</span>
                        {' '}Your order has been confirmed and is being processed.
                    </Alert>
                </div>
            </div>
        </AppLayout>
    );
}
