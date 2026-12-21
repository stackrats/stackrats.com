<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\Http;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Tests never reach real services, such as GitHub from the homepage.
        // Inertia may still try its local server renderer, and render the
        // page itself when that isn't running.
        Http::preventStrayRequests();
        Http::allowStrayRequests([rtrim(config('inertia.ssr.url'), '/').'/*']);
    }
}
