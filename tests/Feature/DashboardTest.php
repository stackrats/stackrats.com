<?php

use App\Enums\InvoiceStatuses;
use App\Models\Invoice;
use App\Models\InvoiceStatus;
use App\Models\User;
use Database\Seeders\InvoiceStatusSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertStatus(200);
});

test('the dashboard totals paid invoices by year', function () {
    $this->seed(InvoiceStatusSeeder::class);
    $user = User::factory()->create();
    $paid = InvoiceStatus::where('name', InvoiceStatuses::PAID->value)->value('id');
    $draft = InvoiceStatus::where('name', InvoiceStatuses::DRAFT->value)->value('id');

    foreach ([
        ['2025-03-01', 100, $paid],
        ['2025-11-20', 50, $paid],
        ['2026-02-10', 200, $paid],
        ['2026-04-01', 999, $draft],
    ] as [$issued, $amount, $status]) {
        Invoice::factory()->create([
            'user_id' => $user->id,
            'issue_date' => $issued,
            'due_date' => $issued,
            'amount' => $amount,
            'invoice_status_id' => $status,
        ]);
    }

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('metrics.revenue_by_year', [
                ['year' => 2026, 'total' => 200],
                ['year' => 2025, 'total' => 150],
            ])
        );
});
