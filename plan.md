# E-commerce Shopping Cart - Implementation Plan

## Project Overview
A simple e-commerce shopping cart system built with Laravel, Inertia.js, React, and Tailwind CSS. Users can browse products, manage cart items, and administrators receive automated notifications for low stock and daily sales reports.

## Technology Stack
- **Backend**: Laravel (PHP Framework)
- **Frontend**: Inertia.js + React
- **Styling**: Tailwind CSS
- **Database**: MySQL/PostgreSQL (or SQLite for development)
- **Queue System**: Laravel Queues (Database or Redis driver)
- **Task Scheduling**: Laravel Scheduler (Cron)
- **Version Control**: Git/GitHub

---

## Implementation Phases

### **Phase 1: Project Setup & Configuration**

#### 1.1 Laravel Installation
- [x] Create new Laravel project
- [ ] Configure environment variables (.env file)
- [ ] Set up database connection

#### 1.2 Install Dependencies
- [ ] Install Laravel Breeze with Inertia.js (React stack)
- [ ] Configure Tailwind CSS
- [ ] Set up Node.js dependencies

#### 1.3 Version Control
- [ ] Initialize Git repository
- [ ] Create .gitignore file
- [ ] Make initial commit

---

### **Phase 2: Database Design & Models**

#### 2.1 Database Migrations
Create migrations for:
- **products** table
  - `id` (Primary Key)
  - `name` (String)
  - `price` (Decimal)
  - `stock_quantity` (Integer)
  - `description` (Text, optional)
  - `image_url` (String, optional)
  - `timestamps`

- **cart_items** table
  - `id` (Primary Key)
  - `user_id` (Foreign Key to users table)
  - `product_id` (Foreign Key to products table)
  - `quantity` (Integer)
  - `timestamps`

- **orders** table
  - `id` (Primary Key)
  - `user_id` (Foreign Key to users table)
  - `total_amount` (Decimal)
  - `status` (Enum: pending, completed, cancelled)
  - `timestamps`

- **order_items** table
  - `id` (Primary Key)
  - `order_id` (Foreign Key to orders table)
  - `product_id` (Foreign Key to products table)
  - `quantity` (Integer)
  - `price` (Decimal - price at time of order)
  - `timestamps`

#### 2.2 Create Models
- Product Model (with relationships)
- CartItem Model (with relationships)
- Order Model (with relationships)
- OrderItem Model (with relationships)

#### 2.3 Model Relationships
- User `hasMany` CartItems
- User `hasMany` Orders
- Product `hasMany` CartItems
- Product `hasMany` OrderItems
- CartItem `belongsTo` User and Product
- Order `hasMany` OrderItems
- Order `belongsTo` User
- OrderItem `belongsTo` Order and Product

---

### **Phase 3: Backend Development**

#### 3.1 Controllers
Create controllers:
- **ProductController**
  - `index()` - List all products
  - `show($id)` - Show single product details
  - `store()` - Add new product (admin only)
  - `update($id)` - Update product (admin only)

- **CartController**
  - `index()` - View cart
  - `store()` - Add item to cart
  - `update($id)` - Update quantity
  - `destroy($id)` - Remove item from cart

- **OrderController**
  - `store()` - Create order from cart
  - `index()` - List user's orders
  - `show($id)` - Show order details

#### 3.2 API Routes
Define routes in `routes/web.php` (using Inertia):
```
GET    /products          -> ProductController@index
GET    /products/{id}     -> ProductController@show
GET    /cart              -> CartController@index
POST   /cart              -> CartController@store
PATCH  /cart/{id}         -> CartController@update
DELETE /cart/{id}         -> CartController@destroy
POST   /orders            -> OrderController@store
GET    /orders            -> OrderController@index
```

#### 3.3 Business Logic
- Stock validation before adding to cart
- Prevent adding out-of-stock items
- Calculate cart totals
- Reduce stock quantity when order is placed
- Trigger low stock notification when stock falls below threshold

---

### **Phase 4: Queue Jobs & Notifications**

#### 4.1 Low Stock Notification Job
- Create `LowStockNotificationJob`
- Configure queue driver (database or redis)
- Create `LowStockNotification` class
- Set up notification channel (email, database, or Slack)

**Implementation**:
- Create job: `php artisan make:job LowStockNotificationJob`
- Create notification: `php artisan make:notification LowStockNotification`
- Trigger job when stock falls below threshold (e.g., < 10 units)
- Use Observer pattern on Product model to detect stock changes

#### 4.2 Queue Configuration
- Set up queue table migration
- Configure `.env` for queue driver
- Create queue worker command

---

### **Phase 5: Scheduled Tasks**

#### 5.1 Daily Sales Report Command
- Create console command: `DailySalesReportCommand`
- Generate report of products sold in the last 24 hours
- Include: product names, quantities sold, total revenue
- Send report via email or save to file

**Implementation**:
- Create command: `php artisan make:command DailySalesReport`
- Schedule in `app/Console/Kernel.php` to run daily at specific time
- Query orders created today
- Format report (JSON, CSV, or email template)
- Send to admin email

#### 5.2 Scheduler Setup
- Configure cron job on server
- Add entry: `* * * * * cd /path-to-project && php artisan schedule:run >> /dev/null 2>&1`

---

### **Phase 6: Frontend Development (React + Inertia.js)**

#### 6.1 React Components
Create components in `resources/js/Pages/`:

- **ProductList.jsx**
  - Display all products in grid/list view
  - Show product name, price, stock status
  - "Add to Cart" button
  - Handle out-of-stock products

- **ProductCard.jsx**
  - Individual product card component
  - Display product image, name, price
  - Add to cart button
  - Show stock availability

- **Cart.jsx**
  - Display cart items
  - Show product details, quantity, subtotal
  - Update quantity controls (+/-)
  - Remove item button
  - Display total price
  - "Checkout" button

- **Checkout.jsx**
  - Order summary
  - Confirm order button
  - Success/error messages

#### 6.2 Shared Components
- **Layout.jsx** - Main layout with header, navigation
- **Button.jsx** - Reusable styled button
- **Input.jsx** - Reusable form input

#### 6.3 State Management
- Use Inertia.js shared data for cart count
- Local component state for cart updates
- Optimistic UI updates for better UX

---

### **Phase 7: Styling with Tailwind CSS**

#### 7.1 Layout & Grid
- Responsive product grid (1 col mobile, 3-4 cols desktop)
- Cart sidebar or dedicated cart page
- Navigation bar with cart icon and item count

#### 7.2 Component Styling
- Product cards with hover effects
- Buttons with primary/secondary variants
- Form inputs with validation states
- Loading states and spinners
- Success/error toast notifications

#### 7.3 Responsive Design
- Mobile-first approach
- Breakpoints: sm, md, lg, xl
- Touch-friendly buttons on mobile

---

### **Phase 8: Integration & Testing**

#### 8.1 Integration
- Connect React components to Laravel backend via Inertia
- Handle form submissions
- Display validation errors
- Implement CSRF protection

#### 8.2 Testing
- **Unit Tests** (PHPUnit)
  - Test Product model methods
  - Test CartItem calculations
  - Test Order creation logic

- **Feature Tests**
  - Test adding items to cart
  - Test updating cart quantities
  - Test order creation
  - Test job dispatching
  - Test scheduled command

- **Browser Tests** (optional - Laravel Dusk)
  - Test complete user flows
  - Test cart functionality end-to-end

---

### **Phase 9: Documentation**

#### 9.1 Create EXPLANATION.md
Include:
- **Architecture Overview**
  - How Laravel, Inertia.js, and React work together
  - Request/response flow

- **Database Schema**
  - Entity relationship diagram
  - Table descriptions

- **Queue System**
  - How jobs are queued and processed
  - Low stock notification workflow

- **Scheduled Tasks**
  - How Laravel scheduler works
  - Daily sales report logic

- **Component Structure**
  - Frontend component hierarchy
  - State management approach

- **Setup Instructions**
  - Installation steps
  - Environment configuration
  - Running queue workers
  - Setting up cron jobs

#### 9.2 Code Documentation
- Add PHPDoc comments to models and controllers
- Add JSDoc comments to React components
- Inline comments for complex logic

---

### **Phase 10: Deployment Preparation**

#### 10.1 Environment Configuration
- Create `.env.example` with all required variables
- Document environment setup

#### 10.2 Production Checklist
- Set `APP_ENV=production`
- Set `APP_DEBUG=false`
- Configure production database
- Set up queue worker (Supervisor)
- Configure cron job for scheduler
- Set up email service (Mailtrap, SendGrid, etc.)
- Optimize autoloader: `composer install --optimize-autoloader --no-dev`
- Cache config: `php artisan config:cache`
- Cache routes: `php artisan route:cache`

---

## Development Timeline Estimate

| Phase | Tasks | Estimated Time |
|-------|-------|----------------|
| Phase 1 | Setup & Configuration | 1-2 hours |
| Phase 2 | Database & Models | 2-3 hours |
| Phase 3 | Backend Development | 4-6 hours |
| Phase 4 | Queue Jobs | 2-3 hours |
| Phase 5 | Scheduled Tasks | 2-3 hours |
| Phase 6 | Frontend Development | 6-8 hours |
| Phase 7 | Styling | 3-4 hours |
| Phase 8 | Testing | 4-6 hours |
| Phase 9 | Documentation | 2-3 hours |
| Phase 10 | Deployment Prep | 2-3 hours |
| **Total** | | **28-41 hours** |

---

## Key Features Summary

✅ Browse products with stock information
✅ Add products to cart
✅ Update cart item quantities
✅ Remove items from cart
✅ Place orders (checkout)
✅ Automatic low stock notifications (Queue Job)
✅ Daily sales reports (Scheduled Task)
✅ Responsive design (Tailwind CSS)
✅ Modern frontend (React + Inertia.js)
✅ Full documentation

---

## Notes

- **Authentication**: Use Laravel Breeze for built-in user authentication
- **Queue Workers**: Must run `php artisan queue:work` in production
- **Scheduler**: Must set up cron job for `php artisan schedule:run`
- **Testing**: Run `php artisan test` before deployment
- **Database Seeding**: Create seeders for sample products and users

---

## Next Steps

1. Set up development environment
2. Configure database and run migrations
3. Create seeders with sample data
4. Build backend API endpoints
5. Develop frontend components
6. Implement queue jobs and scheduling
7. Write tests
8. Deploy to production

