import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Button, Card, Badge } from 'flowbite-react';

export default function Index({ auth, orders }) {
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
            <Head title="My Orders" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {orders.length === 0 ? (
                        <Card className="!bg-white dark:!bg-white">
                            <div className="text-center py-8">
                                <p className="text-gray-500 text-lg mb-4">
                                    You haven't placed any orders yet
                                </p>
                                <Link href={route('home')}>
                                    <Button color="blue">
                                        Start Shopping
                                    </Button>
                                </Link>
                            </div>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order) => (
                                <Card key={order.id} className="!bg-white dark:!bg-white">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h4 className="text-lg font-semibold text-gray-900">
                                                Order #{order.id}
                                            </h4>
                                            <p className="text-sm text-gray-500">
                                                {formatDate(order.created_at)}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <Badge color="success" className="mb-2">
                                                {order.status}
                                            </Badge>
                                            <p className="text-lg font-bold text-blue-600">
                                                ${parseFloat(order.total_amount).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-200 pt-3 mb-3">
                                        <p className="text-sm font-medium text-gray-700 mb-2">
                                            Items ({order.order_items.length}):
                                        </p>
                                        <div className="space-y-1">
                                            {order.order_items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex justify-between text-sm text-gray-600"
                                                >
                                                    <span>
                                                        {item.product.name} × {item.quantity}
                                                    </span>
                                                    <span className="font-medium">
                                                        ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <Link href={route('orders.show', order.id)}>
                                            <Button color="blue" size="sm">
                                                View Details
                                            </Button>
                                        </Link>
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
