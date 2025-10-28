<?php

namespace App\Console\Commands;

use App\Mail\DailySalesReportMail;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class DailySalesReport extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'report:daily-sales';

    /**
     * The console command description.
     */
    protected $description = 'Generate and send daily sales report';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $today = now()->startOfDay();

        // Get orders created today
        $orders = \App\Models\Order::with('orderItems.product')
            ->whereDate('created_at', $today)
            ->get();

        if ($orders->isEmpty()) {
            $this->info('No sales for today.');
            \Log::info('Daily sales report: No sales for ' . $today->toDateString());
            return 0;
        }

        // Calculate statistics
        $totalRevenue = $orders->sum('total_amount');
        $totalOrders = $orders->count();

        // Group products sold
        $productsSold = [];
        foreach ($orders as $order) {
            foreach ($order->orderItems as $item) {
                $productName = $item->product->name;
                if (!isset($productsSold[$productName])) {
                    $productsSold[$productName] = [
                        'quantity' => 0,
                        'revenue' => 0
                    ];
                }
                $productsSold[$productName]['quantity'] += $item->quantity;
                $productsSold[$productName]['revenue'] += ($item->quantity * $item->price);
            }
        }

        // Format report
        $report = "Daily Sales Report - " . $today->toDateString() . "\n";
        $report .= str_repeat('=', 50) . "\n\n";
        $report .= "Total Orders: {$totalOrders}\n";
        $report .= "Total Revenue: $" . number_format($totalRevenue, 2) . "\n\n";
        $report .= "Products Sold:\n";
        $report .= str_repeat('-', 50) . "\n";

        foreach ($productsSold as $productName => $data) {
            $report .= sprintf(
                "- %s: %d units (Revenue: $%s)\n",
                $productName,
                $data['quantity'],
                number_format($data['revenue'], 2)
            );
        }

        // Send email to admin
        $adminEmail = config('app.admin_email', env('ADMIN_EMAIL'));
        if ($adminEmail) {
            Mail::to($adminEmail)->send(new DailySalesReportMail($report, $today->toDateString()));
            $this->info("Report sent to: {$adminEmail}");
        } else {
            $this->warn('No admin email configured. Set ADMIN_EMAIL in .env file.');
        }

        $this->info('Daily sales report generated successfully.');
        $this->line($report);

        return 0;
    }
}
