<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = [
            [
                'name' => 'Laptop Pro 15',
                'price' => 1299.99,
                'stock_quantity' => 25,
                'description' => 'High-performance laptop with 16GB RAM and 512GB SSD',
            ],
            [
                'name' => 'Wireless Mouse',
                'price' => 29.99,
                'stock_quantity' => 150,
                'description' => 'Ergonomic wireless mouse with USB receiver',
            ],
            [
                'name' => 'Mechanical Keyboard',
                'price' => 89.99,
                'stock_quantity' => 75,
                'description' => 'RGB mechanical keyboard with blue switches',
            ],
            [
                'name' => 'USB-C Hub',
                'price' => 49.99,
                'stock_quantity' => 8,
                'description' => '7-in-1 USB-C hub with HDMI and card readers',
            ],
            [
                'name' => '27" Monitor',
                'price' => 349.99,
                'stock_quantity' => 40,
                'description' => '4K UHD monitor with HDR support',
            ],
            [
                'name' => 'Webcam HD',
                'price' => 79.99,
                'stock_quantity' => 5,
                'description' => '1080p webcam with built-in microphone',
            ],
            [
                'name' => 'Laptop Stand',
                'price' => 39.99,
                'stock_quantity' => 100,
                'description' => 'Aluminum laptop stand with adjustable height',
            ],
            [
                'name' => 'External SSD 1TB',
                'price' => 149.99,
                'stock_quantity' => 60,
                'description' => 'Portable SSD with USB 3.2 Gen 2',
            ],
            [
                'name' => 'Wireless Headphones',
                'price' => 199.99,
                'stock_quantity' => 45,
                'description' => 'Noise-cancelling over-ear headphones',
            ],
            [
                'name' => 'Phone Charger 20W',
                'price' => 24.99,
                'stock_quantity' => 200,
                'description' => 'Fast charging USB-C wall charger',
            ],
        ];

        foreach ($products as $product) {
            \App\Models\Product::create($product);
        }
    }
}
