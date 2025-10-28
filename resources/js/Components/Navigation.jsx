import { Link, usePage, router } from '@inertiajs/react';
import { Button } from 'flowbite-react';
import Dropdown from '@/Components/Dropdown';
import { useState } from 'react';

export default function Navigation() {
    const { auth, cartItemsCount, unreadNotifications } = usePage().props;
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);

    const markAsRead = (notificationId) => {
        router.post(route('notifications.read', notificationId), {}, {
            preserveScroll: true,
        });
    };

    const markAllAsRead = () => {
        router.post(route('notifications.readAll'), {}, {
            preserveScroll: true,
        });
    };

    return (
        <nav className="border-b border-gray-100 bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 justify-between">
                    <div className="flex">
                        <div className="flex shrink-0 items-center">
                            <Link href={route('home')} className="text-xl font-bold text-gray-900">
                                Shopping Cart
                            </Link>
                        </div>
                    </div>

                    <div className="hidden sm:ms-6 sm:flex sm:items-center gap-3">
                        {auth.user ? (
                            <>
                                <Link href={route('cart.index')} className="relative">
                                    <Button color="blue" size="sm">
                                        Cart
                                    </Button>
                                    {cartItemsCount > 0 && (
                                        <span className="absolute -top-2 -right-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                                            {cartItemsCount}
                                        </span>
                                    )}
                                </Link>

                                <Link href={route('orders.index')}>
                                    <Button color="gray" size="sm">
                                        Orders
                                    </Button>
                                </Link>

                                {/* Notifications Dropdown */}
                                <div className="relative">
                                    <Dropdown>
                                        <Dropdown.Trigger>
                                            <button className="relative inline-flex items-center rounded-md p-2 text-gray-500 transition duration-150 ease-in-out hover:bg-gray-100 hover:text-gray-700 focus:outline-none">
                                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                                </svg>
                                                {unreadNotifications.length > 0 && (
                                                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                                                        {unreadNotifications.length}
                                                    </span>
                                                )}
                                            </button>
                                        </Dropdown.Trigger>
                                        <Dropdown.Content align="right" width="[420px]">
                                            <div className="px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                                                <span className="text-sm font-semibold text-gray-700">Notifications</span>
                                                {unreadNotifications.length > 0 && (
                                                    <button
                                                        onClick={markAllAsRead}
                                                        className="text-xs text-blue-600 hover:text-blue-800"
                                                    >
                                                        Mark all as read
                                                    </button>
                                                )}
                                            </div>
                                            {unreadNotifications.length === 0 ? (
                                                <div className="px-4 py-8 text-center text-sm text-gray-500">
                                                    No new notifications
                                                </div>
                                            ) : (
                                                <div className="max-h-96 overflow-y-auto">
                                                    {unreadNotifications.map((notification) => (
                                                        <div
                                                            key={notification.id}
                                                            className="px-4 py-3 hover:bg-gray-50 border-b border-gray-100 cursor-pointer"
                                                            onClick={() => markAsRead(notification.id)}
                                                        >
                                                            <div className="flex items-start gap-3">
                                                                <div className="flex-shrink-0 mt-1">
                                                                    <svg className="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                                                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                                    </svg>
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-medium text-gray-900">
                                                                        Low Stock Alert
                                                                    </p>
                                                                    <p className="text-sm text-gray-600 mt-1">
                                                                        {notification.data.product_name} is running low on stock ({notification.data.stock_quantity} units left)
                                                                    </p>
                                                                    <p className="text-xs text-gray-400 mt-1">
                                                                        {new Date(notification.created_at).toLocaleString()}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </Dropdown.Content>
                                    </Dropdown>
                                </div>
                                <div className="relative">
                                    <Dropdown>
                                        <Dropdown.Trigger>
                                            <span className="inline-flex rounded-md">
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center rounded-md border border-transparent bg-white px-3 py-2 text-sm font-medium leading-4 text-gray-500 transition duration-150 ease-in-out hover:text-gray-700 focus:outline-none"
                                                >
                                                    {auth.user.name}
                                                    <svg
                                                        className="-me-0.5 ms-2 h-4 w-4"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                </button>
                                            </span>
                                        </Dropdown.Trigger>
                                        <Dropdown.Content>
                                            <Dropdown.Link href={route('logout')} method="post" as="button">
                                                Log Out
                                            </Dropdown.Link>
                                        </Dropdown.Content>
                                    </Dropdown>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link href={route('login')}>
                                    <Button color="blue" size="sm">
                                        Log in
                                    </Button>
                                </Link>
                                <Link href={route('register')}>
                                    <Button color="gray" size="sm">
                                        Register
                                    </Button>
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="-me-2 flex items-center sm:hidden">
                        <button
                            onClick={() => setShowingNavigationDropdown((prev) => !prev)}
                            className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 transition duration-150 ease-in-out hover:bg-gray-100 hover:text-gray-500 focus:bg-gray-100 focus:text-gray-500 focus:outline-none"
                        >
                            <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                                <path
                                    className={!showingNavigationDropdown ? 'inline-flex' : 'hidden'}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                                <path
                                    className={showingNavigationDropdown ? 'inline-flex' : 'hidden'}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            <div className={(showingNavigationDropdown ? 'block' : 'hidden') + ' sm:hidden'}>
                {auth.user ? (
                    <>
                        <div className="space-y-1 pb-3 pt-2">
                            <Link
                                href={route('cart.index')}
                                className="block border-l-4 border-transparent py-2 pe-4 ps-3 text-base font-medium text-gray-600 transition duration-150 ease-in-out hover:border-gray-300 hover:bg-gray-50 hover:text-gray-800 focus:border-gray-300 focus:bg-gray-50 focus:text-gray-800 focus:outline-none"
                            >
                                Cart {cartItemsCount > 0 && `(${cartItemsCount})`}
                            </Link>
                            <Link
                                href={route('orders.index')}
                                className="block border-l-4 border-transparent py-2 pe-4 ps-3 text-base font-medium text-gray-600 transition duration-150 ease-in-out hover:border-gray-300 hover:bg-gray-50 hover:text-gray-800 focus:border-gray-300 focus:bg-gray-50 focus:text-gray-800 focus:outline-none"
                            >
                                Orders
                            </Link>
                        </div>
                        <div className="border-t border-gray-200 pb-1 pt-4">
                            <div className="px-4">
                                <div className="text-base font-medium text-gray-800">{auth.user.name}</div>
                                <div className="text-sm font-medium text-gray-500">{auth.user.email}</div>
                            </div>
                            <div className="mt-3 space-y-1">
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="block w-full border-l-4 border-transparent py-2 pe-4 ps-3 text-left text-base font-medium text-gray-600 transition duration-150 ease-in-out hover:border-gray-300 hover:bg-gray-50 hover:text-gray-800 focus:border-gray-300 focus:bg-gray-50 focus:text-gray-800 focus:outline-none"
                                >
                                    Log Out
                                </Link>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="space-y-1 pb-3 pt-2">
                        <Link
                            href={route('login')}
                            className="block border-l-4 border-transparent py-2 pe-4 ps-3 text-base font-medium text-gray-600 transition duration-150 ease-in-out hover:border-gray-300 hover:bg-gray-50 hover:text-gray-800 focus:border-gray-300 focus:bg-gray-50 focus:text-gray-800 focus:outline-none"
                        >
                            Log in
                        </Link>
                        <Link
                            href={route('register')}
                            className="block border-l-4 border-transparent py-2 pe-4 ps-3 text-base font-medium text-gray-600 transition duration-150 ease-in-out hover:border-gray-300 hover:bg-gray-50 hover:text-gray-800 focus:border-gray-300 focus:bg-gray-50 focus:text-gray-800 focus:outline-none"
                        >
                            Register
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
