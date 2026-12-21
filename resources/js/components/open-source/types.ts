export type OpenSourceProject = {
    name: string;
    repo: string;
    stage: string;
    summary: string;
    terminal: string[];
    website: string | null;
    url: string;
    // From GitHub, when it has answered.
    stars: number | null;
    version: string | null;
    releaseUrl: string | null;
    releasedAt: string | null;
};

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 365 * 864e5],
    ['month', 30 * 864e5],
    ['week', 7 * 864e5],
    ['day', 864e5],
    ['hour', 36e5],
];

// "3 weeks ago", "yesterday" or "this hour".
export function ago(date: string, now = Date.now()) {
    const elapsed = new Date(date).getTime() - now;
    const [unit, size] =
        UNITS.find(([, size]) => Math.abs(elapsed) >= size) ?? UNITS[4];

    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
        Math.round(elapsed / size),
        unit,
    );
}
