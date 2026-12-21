<?php

namespace App\Services;

use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class OpenSourceProjects
{
    private const CACHE_KEY = 'open-source-projects:github';

    /**
     * The homepage's projects from config/projects.php, with their stars and
     * latest release from GitHub when it has answered.
     *
     * @return list<array<string, mixed>>
     */
    public function all(): array
    {
        $projects = config('projects');
        $github = $this->github(array_column($projects, 'repo'));

        return array_map(fn (array $project) => [
            ...$project,
            'url' => "https://github.com/{$project['repo']}",
            'stars' => null,
            'version' => null,
            'releaseUrl' => null,
            'releasedAt' => null,
            ...($github[$project['repo']] ?? []),
        ], $projects);
    }

    /**
     * Kept for an hour, then refreshed once a response has been sent: six
     * requests an hour at most, well inside the 60 GitHub allows without a
     * token. A repository GitHub doesn't answer for keeps what it had before.
     *
     * @param  list<string>  $repos
     * @return array<string, array<string, mixed>>
     */
    private function github(array $repos): array
    {
        return Cache::flexible(
            self::CACHE_KEY,
            [now()->addHour(), now()->addWeek()],
            fn () => array_replace(Cache::get(self::CACHE_KEY, []), $this->fetch($repos)),
        );
    }

    /**
     * @param  list<string>  $repos
     * @return array<string, array<string, mixed>>
     */
    private function fetch(array $repos): array
    {
        $token = config('services.github.token');
        $paths = collect($repos)
            ->crossJoin(['', '/releases/latest'])
            ->map(fn (array $parts) => implode($parts));

        // Each response is keyed by its path, such as "stackrats/mast/releases/latest".
        // The homepage never fails for want of GitHub's numbers.
        $responses = rescue(fn () => Http::pool(fn (Pool $pool) => $paths->each(
            fn (string $path) => $pool->as($path)
                ->baseUrl('https://api.github.com/repos/')
                ->accept('application/vnd.github+json')
                ->when($token, fn ($request) => $request->withToken($token))
                ->timeout(3)
                ->get($path),
        )), [], report: false);

        // A request that failed to connect leaves an exception in its place.
        $answer = function (string $path) use ($responses): ?Response {
            $response = $responses[$path] ?? null;

            return $response instanceof Response && $response->successful() ? $response : null;
        };

        return collect($repos)
            ->filter(fn (string $repo) => $answer($repo))
            ->mapWithKeys(function (string $repo) use ($answer) {
                $release = $answer("{$repo}/releases/latest");

                return [$repo => [
                    'stars' => $answer($repo)->json('stargazers_count'),
                    'version' => $release?->json('tag_name'),
                    'releaseUrl' => $release?->json('html_url'),
                    'releasedAt' => $release?->json('published_at'),
                ]];
            })
            ->all();
    }
}
