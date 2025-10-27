# E-commerce Shopping Cart - Code Explanation

## Project Overview

This is a simple e-commerce shopping cart application built with Laravel, Inertia.js, React, and Tailwind CSS. Users can browse products, add them to a cart, update quantities, and place orders. The system includes automated low stock notifications and daily sales reports.

## Architecture

### Tech Stack
- **Backend**: Laravel 12 (PHP 8.2+)
- **Frontend**: React 18 with Inertia.js
- **Styling**: Tailwind CSS
- **Database**: MySQL/MariaDB
- **Queue System**: Laravel Queues (Database driver)
- **Task Scheduling**: Laravel Scheduler

### How Inertia.js Works
Inertia.js acts as a bridge between Laravel and React, allowing us to build a single-page application (SPA) without building a separate API. When a user navigates:

1. Laravel controller returns `Inertia::render('Component', [...data])`
2. Inertia sends JSON response with component name and data
3. React receives the data and renders the component
4. No page reload, seamless SPA experience

## Database Schema

### Tables

#### products
- `id`: Primary key
- `name`: Product name
- `price`: Decimal (10,2) - Product price
- `stock_quantity`: Integer - Available stock
- `description`: Text - Product description (optional)
- `image_url`: String - Product image URL (optional)
- `timestamps`: created_at, updated_at

#### cart_items
- `id`: Primary key
- `user_id`: Foreign key → users
- `product_id`: Foreign key → products
- `quantity`: Integer - Quantity in cart
- `timestamps`

#### orders
- `id`: Primary key
- `user_id`: Foreign key → users
- `total_amount`: Decimal (10,2) - Order total
- `status`: Enum (pending, completed, cancelled)
- `timestamps`

#### order_items
- `id`: Primary key
- `order_id`: Foreign key → orders
- `product_id`: Foreign key → products
- `quantity`: Integer - Quantity ordered
- `price`: Decimal (10,2) - Price at time of order
- `timestamps`

### Relationships
- User `hasMany` CartItems, Orders
- Product `hasMany` CartItems, OrderItems
- CartItem `belongsTo` User, Product
- Order `hasMany` OrderItems, `belongsTo` User
- OrderItem `belongsTo` Order, Product

## Backend Structure

### Models

#### Product Model (`app/Models/Product.php`)
```php
- fillable: name, price, stock_quantity, description, image_url
- relationships: cartItems(), orderItems()
- casts: price to decimal
```

#### CartItem Model (`app/Models/CartItem.php`)
```php
- fillable: user_id, product_id, quantity
- relationships: user(), product()
- accessor: getSubtotalAttribute() - calculates item subtotal
```

#### Order Model (`app/Models/Order.php`)
```php
- fillable: user_id, total_amount, status
- relationships: user(), orderItems()
- casts: total_amount to decimal
```

#### OrderItem Model (`app/Models/OrderItem.php`)
```php
- fillable: order_id, product_id, quantity, price
- relationships: order(), product()
- accessor: getSubtotalAttribute()
- casts: price to decimal
```

### Controllers

#### ProductController (`app/Http/Controllers/ProductController.php`)
- `index()`: List all products with stock > 0
- `show($id)`: Show single product details

#### CartController (`app/Http/Controllers/CartController.php`)
- `index()`: Display user's cart with items and total
- `store()`: Add product to cart (checks stock, handles duplicates)
- `update()`: Update cart item quantity (validates stock)
- `destroy()`: Remove item from cart

#### OrderController (`app/Http/Controllers/OrderController.php`)
- `store()`: Create order from cart items
  - Validates stock availability
  - Creates order and order_items
  - Reduces product stock
  - Clears cart
  - Triggers low stock notification if needed
- `index()`: List user's orders
- `show($id)`: Show order details

## Queue Jobs & Background Processing

### Low Stock Notification Job

**File**: `app/Jobs/LowStockNotificationJob.php`

**Purpose**: Sends notification to admin when product stock falls below threshold

**Trigger**: Dispatched when order is placed and stock drops below LOW_STOCK_THRESHOLD (e.g., 10 units)

**How it works**:
1. Job is dispatched to queue: `LowStockNotificationJob::dispatch($product)`
2. Queue worker processes job
3. Notification sent via configured channel (email, database, Slack)

**Queue Configuration**:
- Driver: Database (configured in `.env`: `QUEUE_CONNECTION=database`)
- Jobs table migration: `database/migrations/0001_01_01_000002_create_jobs_table.php`

**Running Queue Worker**:
```bash
php artisan queue:work
# Or with supervisor in production
```

### Notification Class

**File**: `app/Notifications/LowStockNotification.php`

Notification channels: mail, database
Contains: Product name, current stock level, timestamp

## Scheduled Tasks

### Daily Sales Report Command

**File**: `app/Console/Commands/DailySalesReport.php`

**Purpose**: Generate and send daily sales report to admin

**Schedule**: Runs every day at 18:00 (configured in `app/Console/Kernel.php`)

**What it does**:
1. Queries orders created in last 24 hours
2. Aggregates: product names, quantities sold, total revenue
3. Formats report (email or log)
4. Sends to admin email

**Report includes**:
- Date range
- List of products sold with quantities
- Total revenue for the day
- Number of orders

### How Laravel Scheduler Works

**Kernel Configuration** (`app/Console/Kernel.php`):
```php
protected function schedule(Schedule $schedule)
{
    $schedule->command('report:daily-sales')
        ->dailyAt('18:00');
}
```

**Server Cron Job** (required for scheduler to work):
```cron
* * * * * cd /path-to-project && php artisan schedule:run >> /dev/null 2>&1
```

This cron job runs every minute and checks if any scheduled tasks need to run.

## Frontend Structure (React + Inertia.js)

### Component Hierarchy

```
resources/js/
├── Layouts/
│   ├── AuthenticatedLayout.jsx    # Main layout for logged-in users
│   └── GuestLayout.jsx            # Layout for guest pages
├── Pages/
│   ├── Products/
│   │   ├── Index.jsx              # Products listing page
│   │   └── Show.jsx               # Single product page
│   ├── Cart/
│   │   └── Index.jsx              # Shopping cart page
│   └── Orders/
│       ├── Index.jsx              # Orders history
│       └── Show.jsx               # Order details
└── Components/
    ├── ProductCard.jsx            # Individual product display
    ├── CartItem.jsx               # Cart item display
    └── Button components...
```

### Key React Components

#### Products/Index.jsx
- Displays grid of products
- Each product shows: image, name, price, stock status
- "Add to Cart" button
- Uses Inertia form helper for submissions

#### Cart/Index.jsx
- Lists cart items with product details
- Quantity controls (+/-)
- Remove button
- Displays subtotal and total
- "Checkout" button to create order

#### State Management
- Uses Inertia.js shared data for cart count
- Local React state for UI interactions
- Optimistic UI updates for better UX

## Routes

**File**: `routes/web.php`

```php
// Public routes
Route::get('/', [ProductController::class, 'index']);
Route::get('/products/{product}', [ProductController::class, 'show']);

// Authenticated routes
Route::middleware('auth')->group(function () {
    // Cart
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart', [CartController::class, 'store']);
    Route::patch('/cart/{cartItem}', [CartController::class, 'update']);
    Route::delete('/cart/{cartItem}', [CartController::class, 'destroy']);

    // Orders
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
});
```

## Styling with Tailwind CSS

**Configuration**: `tailwind.config.js`

**Features**:
- Mobile-first responsive design
- Utility-first approach
- Custom color palette (can be extended)
- Responsive breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)

**Component Styling**:
- Product grid: `grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6`
- Buttons: Primary, secondary, danger variants
- Forms: Styled inputs with validation states
- Cards: Shadow, rounded corners, hover effects

## Setup Instructions

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 20+ and npm
- MySQL/MariaDB

### Installation Steps

1. **Clone and install dependencies**:
```bash
git clone <repository>
cd shopping_cart
composer install
npm install
```

2. **Environment configuration**:
```bash
cp .env.example .env
php artisan key:generate
```

3. **Configure database** (.env):
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=shopping_cart
DB_USERNAME=root
DB_PASSWORD=your_password
```

4. **Configure queue** (.env):
```
QUEUE_CONNECTION=database
```

5. **Run migrations**:
```bash
php artisan migrate
```

6. **Seed database** (optional):
```bash
php artisan db:seed
```

7. **Build assets**:
```bash
npm run build
# Or for development:
npm run dev
```

8. **Start development server**:
```bash
php artisan serve
```

### Production Setup

1. **Optimize autoloader**:
```bash
composer install --optimize-autoloader --no-dev
```

2. **Cache config and routes**:
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

3. **Set up queue worker** (using Supervisor):
```ini
[program:shopping-cart-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /path/to/artisan queue:work --sleep=3 --tries=3
autostart=true
autorestart=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/path/to/storage/logs/worker.log
```

4. **Set up cron job** for scheduler:
```bash
* * * * * cd /path-to-project && php artisan schedule:run >> /dev/null 2>&1
```

## Key Features Summary

✅ **Product Browsing**: View all available products with stock information
✅ **Shopping Cart**: Add, update, remove items
✅ **Stock Validation**: Prevents over-purchasing
✅ **Order Placement**: Convert cart to order
✅ **Stock Management**: Automatic stock reduction on order
✅ **Low Stock Alerts**: Queue job triggers notification when stock < threshold
✅ **Daily Sales Reports**: Scheduled command runs every evening
✅ **Authentication**: Laravel Breeze with email/password
✅ **Responsive Design**: Mobile-first Tailwind CSS
✅ **SPA Experience**: Inertia.js seamless navigation

## Code Flow Examples

### Adding Product to Cart
1. User clicks "Add to Cart" on ProductCard component
2. React submits POST request via Inertia
3. CartController::store() validates data
4. Checks product stock availability
5. Creates or updates CartItem
6. Returns success message
7. React re-renders with updated cart count

### Placing an Order
1. User clicks "Checkout" in Cart
2. OrderController::store() executes
3. Validates all cart items have sufficient stock
4. Creates Order record
5. Creates OrderItem records for each cart item
6. Reduces product stock quantities
7. Checks if any product stock < LOW_STOCK_THRESHOLD
8. If yes, dispatches LowStockNotificationJob
9. Clears user's cart
10. Redirects to order confirmation page

### Daily Sales Report
1. Cron job runs every minute
2. Laravel scheduler checks scheduled tasks
3. At 18:00, DailySalesReport command executes
4. Queries orders where created_at = today
5. Aggregates data (products sold, quantities, revenue)
6. Formats report
7. Sends email to admin
8. Logs completion

## Testing

Run tests:
```bash
php artisan test
```

Test coverage includes:
- Unit tests for models
- Feature tests for controllers
- Cart operations (add, update, remove)
- Order creation
- Stock validation
- Queue job execution

## Security Considerations

- CSRF protection enabled
- User authorization for cart/order operations
- Input validation on all requests
- Password hashing (bcrypt)
- SQL injection prevention (Eloquent ORM)
- XSS protection (React escapes by default)

## Performance Optimizations

- Eager loading relationships (`with()`)
- Database indexing on foreign keys
- Asset compilation and minification (Vite)
- Opcache enabled in production
- Queue workers for background tasks

## Troubleshooting

**Queue jobs not processing**:
```bash
php artisan queue:work
```

**Scheduler not running**:
Check cron job is configured correctly

**Assets not loading**:
```bash
npm run build
php artisan storage:link
```

**Database connection error**:
Verify `.env` credentials and MySQL service is running

## Future Enhancements

- Product search and filtering
- Product categories
- User reviews and ratings
- Payment gateway integration
- Order tracking
- Admin dashboard
- Product inventory management
- Email notifications for orders
- Wishlist functionality

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Write tests
5. Submit pull request

## License

This project is open-source and available under the MIT License.
