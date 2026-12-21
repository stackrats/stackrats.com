<?php

use App\Services\OpenSourceProjects;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

// Answers for Mast; GitHub knows nothing of the other repositories. While
// $down is true, no request reaches it.
function fakeGitHub(bool &$down = false): void
{
    $answers = [
        'stackrats/mast' => ['stargazers_count' => 11],
        'stackrats/mast/releases/latest' => [
            'tag_name' => 'v0.9.1',
            'html_url' => 'https://github.com/stackrats/mast/releases/tag/v0.9.1',
            'published_at' => '2026-11-28T23:30:01Z',
        ],
    ];

    Http::fake(function (Request $request) use (&$down, $answers) {
        if ($down) {
            return Http::failedConnection()($request);
        }

        $answer = $answers[str($request->url())->after('https://api.github.com/repos/')->value()] ?? null;

        return $answer ? Http::response($answer) : Http::response(['message' => 'Not Found'], 404);
    });
}

test('the public homepage identifies the company with or without JavaScript', function (string $route) {
    fakeGitHub();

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
            'web, mobile and desktop apps',
            'mailto:matt@stackrats.com',
            'https://github.com/stackrats/mast',
            'https://github.com/stackrats/laranative',
            'https://github.com/stackrats/buildbridge',
            'Company No. 9480131',
            'NZBN 9429054150164',
            '</noscript>',
        ], false);
})->with(['home', 'register']);

test('the homepage shows the open source projects with their numbers from GitHub', function () {
    fakeGitHub();

    $this->get(route('home'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('projects', 3)
            ->where('projects.0.name', 'Mast')
            ->where('projects.0.url', 'https://github.com/stackrats/mast')
            ->where('projects.0.stars', 11)
            ->where('projects.0.version', 'v0.9.1')
            ->where('projects.0.releasedAt', '2026-11-28T23:30:01Z')
            ->where('projects.1.name', 'LaraNative')
            ->where('projects.1.stars', null)
            ->where('projects.2.name', 'buildbridge')
        );
});

test('the projects are still shown when GitHub does not answer', function () {
    $down = true;
    fakeGitHub($down);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('projects', 3)
            ->where('projects.0.name', 'Mast')
            ->where('projects.0.stars', null)
            ->where('projects.0.version', null)
        );
});

test('GitHub is asked again after an hour, once the page has been sent', function () {
    fakeGitHub();
    $this->withoutDefer();
    $projects = app(OpenSourceProjects::class);

    $projects->all();
    $this->travel(50)->minutes();
    $projects->all();
    Http::assertSentCount(6);

    $this->travel(20)->minutes();
    $projects->all();
    Http::assertSentCount(12);
});

test('a repository keeps its last numbers when GitHub fails to refresh it', function () {
    $down = false;
    fakeGitHub($down);
    $this->withoutDefer();
    $projects = app(OpenSourceProjects::class);
    $projects->all();

    $down = true;
    $this->travel(2)->hours();
    $projects->all(); // Still the old numbers, and refreshes them.

    expect($projects->all()[0])
        ->stars->toBe(11)
        ->version->toBe('v0.9.1');
});
