// A seeded maze around the logo, drawn in the circuit's 1536 x 394 space.
// The same seed gives the same maze on the server and in the browser.

export const CELL = 32;
const COLS = 48;
const ROWS = 12;

// The symbol and wordmark, with a little room around each.
const LOGO = [
    { x0: 694, x1: 842, y0: 39, y1: 186 },
    { x0: 489, x1: 1047, y0: 193, y1: 344 },
];

export type Point = [number, number];
export type Maze = ReturnType<typeof buildMaze>;

function seeded(seed: number) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export const cellAt = (col: number, row: number) => row * COLS + col;
export const centre = (cell: number): Point => [
    (cell % COLS) * CELL + CELL / 2,
    Math.floor(cell / COLS) * CELL + CELL / 2,
];
const edge = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

function isOpen(col: number, row: number) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;

    return !LOGO.some(
        (box) =>
            col * CELL < box.x1 &&
            (col + 1) * CELL > box.x0 &&
            row * CELL < box.y1 &&
            (row + 1) * CELL > box.y0,
    );
}

function neighbours(cell: number) {
    const col = cell % COLS;
    const row = Math.floor(cell / COLS);

    return (
        [
            [col + 1, row],
            [col - 1, row],
            [col, row + 1],
            [col, row - 1],
        ] as const
    )
        .filter(([c, r]) => isOpen(c, r))
        .map(([c, r]) => cellAt(c, r));
}

// Grows a single tree through every open cell, so any two cells have
// exactly one route between them.
function carve(random: () => number) {
    const passages = new Set<string>();
    const seen = new Set([0]);
    const active = [0];

    while (active.length) {
        const index =
            random() < 0.7
                ? active.length - 1
                : Math.floor(random() * active.length);
        const cell = active[index];
        const options = neighbours(cell).filter((n) => !seen.has(n));

        if (!options.length) {
            active.splice(index, 1);
            continue;
        }

        const next = options[Math.floor(random() * options.length)];
        passages.add(edge(cell, next));
        seen.add(next);
        active.push(next);
    }

    return passages;
}

function walls(passages: Set<string>) {
    let d = '';

    // Join neighbouring wall pieces into longer lines.
    for (let row = 0; row < ROWS - 1; row++) {
        let start: number | null = null;
        for (let col = 0; col <= COLS; col++) {
            const wall =
                col < COLS &&
                isOpen(col, row) &&
                isOpen(col, row + 1) &&
                !passages.has(edge(cellAt(col, row), cellAt(col, row + 1)));
            if (wall && start === null) start = col;
            if (!wall && start !== null) {
                d += `M${start * CELL} ${(row + 1) * CELL}H${col * CELL}`;
                start = null;
            }
        }
    }

    for (let col = 0; col < COLS - 1; col++) {
        let start: number | null = null;
        for (let row = 0; row <= ROWS; row++) {
            const wall =
                row < ROWS &&
                isOpen(col, row) &&
                isOpen(col + 1, row) &&
                !passages.has(edge(cellAt(col, row), cellAt(col + 1, row)));
            if (wall && start === null) start = row;
            if (!wall && start !== null) {
                d += `M${(col + 1) * CELL} ${start * CELL}V${row * CELL}`;
                start = null;
            }
        }
    }

    return d;
}

export function buildMaze(seed: number) {
    const passages = carve(seeded(seed));
    const cells = Array.from({ length: COLS * ROWS }, (_, i) => i).filter(
        (cell) => isOpen(cell % COLS, Math.floor(cell / COLS)),
    );

    const exits = (cell: number) =>
        neighbours(cell).filter((n) => passages.has(edge(cell, n)));

    // The first step on the only route between two cells.
    function stepTowards(from: number, to: number) {
        const seen = new Set([to]);
        const queue = [to];

        while (queue.length) {
            const cell = queue.shift()!;
            for (const next of exits(cell)) {
                if (next === from) return cell;
                if (seen.has(next)) continue;
                seen.add(next);
                queue.push(next);
            }
        }

        return from;
    }

    // The open cell closest to a point, such as the mouse pointer.
    function cellNear([x, y]: Point) {
        let closest = cells[0];
        let best = Infinity;

        for (const cell of cells) {
            const [cx, cy] = centre(cell);
            const distance = (cx - x) ** 2 + (cy - y) ** 2;
            if (distance < best) {
                closest = cell;
                best = distance;
            }
        }

        return closest;
    }

    return { walls: walls(passages), cells, exits, stepTowards, cellNear };
}
