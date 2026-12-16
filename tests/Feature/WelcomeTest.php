<?php

use Inertia\Testing\AssertableInertia as Assert;

test('the public homepage identifies the company with or without JavaScript', function (string $route) {
    $this->get(route($route))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Welcome')
            ->where('canRegister', false)
            ->where('company.name', 'Stackrats Limited')
            ->where('company.number', '9480131')
            ->where('company.nzbn', '9429054150164')
            ->where('company.email', 'matt@stackrats.com')
        )
        ->assertSeeInOrder([
            '<noscript>',
            'Stackrats Limited',
            'websites, web apps and mobile apps',
            'mailto:matt@stackrats.com',
            'Company No. 9480131',
            'NZBN 9429054150164',
            '</noscript>',
        ], false);
})->with(['home', 'register']);
