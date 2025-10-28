<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Low Stock Threshold
    |--------------------------------------------------------------------------
    |
    | The minimum stock quantity before triggering low stock notifications.
    | When a product's stock falls below this threshold, administrators
    | will receive notifications.
    |
    */

    'low_stock_threshold' => env('LOW_STOCK_THRESHOLD', 10),

    /*
    |--------------------------------------------------------------------------
    | Admin Email
    |--------------------------------------------------------------------------
    |
    | Email address for receiving administrative notifications such as
    | low stock alerts and daily sales reports.
    |
    */

    'admin_email' => env('ADMIN_EMAIL', 'admin@example.com'),

    /*
    |--------------------------------------------------------------------------
    | Daily Report Time
    |--------------------------------------------------------------------------
    |
    | Time when daily sales reports should be generated and sent.
    | Format: 24-hour format (e.g., '18:00' for 6:00 PM)
    |
    */

    'daily_report_time' => env('DAILY_REPORT_TIME', '18:00'),

];
