<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}"  @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            document.documentElement.classList.add('js');

            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        <x-favicon-meta />

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />

        @vite(['resources/js/app.ts', "resources/js/pages/{$page['component']}.vue"])
        @inertiaHead

        {{-- Inertia sets this when the page was rendered on the server. Without it, the homepage still needs its title, description and details. --}}
        @php($serverRendered = ! empty($__inertiaSsrResponse))
        @if ($page['component'] !== 'Welcome')
            <title inertia>{{ config('app.name', 'Laravel') }}</title>
        @elseif (! $serverRendered)
            <title inertia>App development - {{ $page['props']['company']['name'] }}</title>
            <meta inertia="description" name="description" content="{{ $page['props']['company']['description'] }}">
        @endif
    </head>
    <body class="font-sans antialiased">
        @if ($page['component'] === 'Welcome' && ! $serverRendered)
            @php($company = $page['props']['company'])
            <noscript>
                <main class="mx-auto max-w-xl space-y-4 px-6 py-16">
                    <h1 class="text-3xl font-bold">{{ $company['name'] }}</h1>
                    <p>{{ $company['description'] }}</p>
                    <p>Contact Stackrats at <a class="underline" href="mailto:{{ $company['email'] }}">{{ $company['email'] }}</a></p>
                    <p>Our open source projects:
                        @foreach ($page['props']['projects'] as $project)
                            <a class="underline" href="{{ $project['url'] }}">{{ $project['name'] }}</a>{{ $loop->last ? '' : ',' }}
                        @endforeach
                    </p>
                    <p>Company No. {{ $company['number'] }} · NZBN {{ $company['nzbn'] }}</p>
                </main>
            </noscript>
        @endif
        @inertia
    </body>
</html>
