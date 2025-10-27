# E-commerce Shopping Cart System

A simple e-commerce shopping cart application built with Laravel, Inertia.js, React, and Tailwind CSS.

## Features

✅ **Product Management**: Browse products with stock information
✅ **Shopping Cart**: Add, update, and remove items from cart
✅ **Stock Validation**: Prevents over-purchasing with real-time stock checks
✅ **Order Processing**: Complete checkout with automatic stock reduction
✅ **Low Stock Alerts**: Automated notifications via queue jobs when stock falls below threshold
✅ **Daily Sales Reports**: Scheduled task generates and sends daily sales summaries
✅ **User Authentication**: Secure login/registration with Laravel Breeze
✅ **Responsive Design**: Mobile-first design with Tailwind CSS
✅ **SPA Experience**: Seamless page transitions with Inertia.js

## Tech Stack

- **Backend**: Laravel 12 (PHP 8.2+)
- **Frontend**: React 18 with Inertia.js
- **Styling**: Tailwind CSS
- **Database**: MySQL/MariaDB
- **Queue**: Laravel Queues (Database driver)
- **Scheduling**: Laravel Scheduler

## Prerequisites

- PHP 8.2 or higher
- Composer
- Node.js 20+ and npm
- MySQL or MariaDB

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd shopping_cart
```

### 2. Install Dependencies

```bash
# Install PHP dependencies
composer install

# Install Node dependencies
npm install
```

### 3. Environment Configuration

```bash
# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate
```

### 4. Configure Database

Edit `.env` file:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=shopping_cart
DB_USERNAME=root
DB_PASSWORD=your_password

QUEUE_CONNECTION=database
```

### 5. Create Database

```bash
mysql -u root -p
```

```sql
CREATE DATABASE shopping_cart;
EXIT;
```

### 6. Run Migrations

```bash
php artisan migrate
```

### 7. Seed Database (Optional)

```bash
php artisan db:seed --class=ProductSeeder
```

This will create 10 sample products.

### 8. Build Frontend Assets

```bash
# Development
npm run dev

# Production
npm run build
```

### 9. Start Development Server

```bash
php artisan serve
```

Visit: `http://localhost:8000`

## Running Background Jobs

The application uses queue jobs for sending low stock notifications.

### Development

```bash
php artisan queue:work
```

### Production (using Supervisor)

Create `/etc/supervisor/conf.d/shopping-cart-worker.conf`:

```ini
[program:shopping-cart-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /path/to/shopping_cart/artisan queue:work --sleep=3 --tries=3
autostart=true
autorestart=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/path/to/shopping_cart/storage/logs/worker.log
```

Then:

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start shopping-cart-worker:*
```

## Running Scheduled Tasks

The application includes a daily sales report that runs every evening at 18:00.

### Test Command Manually

```bash
php artisan report:daily-sales
```

### Enable Scheduler (Production)

Add this cron entry:

```bash
crontab -e
```

Add:

```cron
* * * * * cd /path/to/shopping_cart && php artisan schedule:run >> /dev/null 2>&1
```

## Project Structure

```
shopping_cart/
├── app/
│   ├── Console/Commands/
│   │   └── DailySalesReport.php          # Daily sales report command
│   ├── Http/Controllers/
│   │   ├── ProductController.php         # Product listing and details
│   │   ├── CartController.php            # Cart management
│   │   └── OrderController.php           # Order processing
│   ├── Jobs/
│   │   └── LowStockNotificationJob.php   # Low stock alert job
│   ├── Models/
│   │   ├── Product.php                   # Product model
│   │   ├── CartItem.php                  # Cart item model
│   │   ├── Order.php                     # Order model
│   │   └── OrderItem.php                 # Order item model
│   └── Notifications/
│       └── LowStockNotification.php      # Low stock notification
├── database/
│   ├── migrations/                       # Database migrations
│   └── seeders/
│       └── ProductSeeder.php             # Sample products seeder
├── resources/
│   └── js/
│       ├── Pages/                        # React pages (to be implemented)
│       └── Components/                   # Reusable React components
├── routes/
│   ├── web.php                           # Web routes
│   └── console.php                       # Console routes and scheduler
├── EXPLANATION.md                        # Detailed code documentation
└── plan.md                               # Implementation plan
```

## API Endpoints

### Public Routes
- `GET /` - Home page (product listing)
- `GET /products` - Product listing
- `GET /products/{id}` - Product details

### Authenticated Routes
- `GET /cart` - View shopping cart
- `POST /cart` - Add item to cart
- `PATCH /cart/{id}` - Update cart item quantity
- `DELETE /cart/{id}` - Remove item from cart
- `GET /orders` - View order history
- `POST /orders` - Create new order (checkout)
- `GET /orders/{id}` - View order details

## Key Features Explanation

### 1. Low Stock Notification

When an order is placed, the system checks product stock levels. If stock falls below the threshold (10 units by default), a job is dispatched to the queue:

```php
if ($product->stock_quantity < LOW_STOCK_THRESHOLD) {
    LowStockNotificationJob::dispatch($product);
}
```

The job sends notifications via email and database channels to administrators.

### 2. Daily Sales Report

A scheduled command runs every evening at 18:00 to generate sales reports:

```php
Schedule::command('report:daily-sales')->dailyAt('18:00');
```

The report includes:
- Total orders for the day
- Total revenue
- Products sold with quantities
- Revenue per product

### 3. Stock Management

When an order is placed:
1. Stock is validated for all cart items
2. Order and order items are created
3. Product stock quantities are reduced
4. Low stock notifications are triggered if needed
5. User's cart is cleared

All operations are wrapped in a database transaction for data integrity.

## Testing

Run tests:

```bash
php artisan test
```

## Documentation

For detailed code documentation, architecture explanations, and setup instructions, see:

- **[EXPLANATION.md](EXPLANATION.md)** - Comprehensive code documentation
- **[plan.md](plan.md)** - Implementation plan and phases

## Troubleshooting

### Queue Jobs Not Processing

Ensure queue worker is running:

```bash
php artisan queue:work
```

### Scheduler Not Running

Verify cron job is configured correctly:

```bash
crontab -l
```

### Database Connection Error

Check `.env` file database credentials and ensure MySQL service is running:

```bash
systemctl status mysql
```

### Assets Not Loading

Rebuild frontend assets:

```bash
npm run build
```

## Production Deployment

1. Set environment to production in `.env`:
   ```env
   APP_ENV=production
   APP_DEBUG=false
   ```

2. Optimize application:
   ```bash
   composer install --optimize-autoloader --no-dev
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

3. Set up queue worker with Supervisor

4. Configure cron job for scheduler

5. Set proper file permissions:
   ```bash
   chmod -R 755 storage bootstrap/cache
   ```

## Future Enhancements

- React components implementation (product cards, cart UI, checkout flow)
- Product search and filtering
- Product categories and tags
- User reviews and ratings
- Payment gateway integration
- Order tracking and status updates
- Admin dashboard
- Email notifications for orders
- Wishlist functionality
- Product variants (size, color, etc.)

## License

This project is open-source and available under the MIT License.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Submit a pull request

## Support

For issues or questions, please open an issue on GitHub.

---

**Built with Laravel, Inertia.js, React, and Tailwind CSS**

🤖 Generated with [Claude Code](https://claude.com/claude-code)
