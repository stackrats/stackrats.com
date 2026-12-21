// Moves the rats through the maze, one cell at a time, leaving a short tail.
import type { Maze, Point } from './maze';
import { CELL, centre } from './maze';

const TAIL = 130;
const SPEED = { wander: 70, chase: 125 };
// How quickly the drawn rat catches up with its spot in the maze. Lower
// values round the corners more.
const SMOOTHING = 14;

export const TAIL_PIECES = 8;

export type Rat = {
    // The current leg runs from this point to the centre of `cell`.
    from: Point;
    cell: number;
    previous: number | null;
    travelled: number;
    speed: number;
    position: Point;
    // Newest first.
    trail: Point[];
    goal: number | null;
    sniffing: number;
};

export function createRat(entry: Point, cell: number): Rat {
    return {
        from: entry,
        cell,
        previous: null,
        travelled: 0,
        speed: SPEED.wander,
        position: [...entry],
        trail: [[...entry]],
        goal: null,
        sniffing: 0,
    };
}

export const pick = <T>(items: T[]) =>
    items[Math.floor(Math.random() * items.length)];

function nextCell(
    rat: Rat,
    maze: Maze,
    pointer: number | null,
    pickGoal: (rat: Rat) => number,
) {
    const here = rat.cell;
    const exits = maze.exits(here);
    const onward = exits.filter((cell) => cell !== rat.previous);
    const wander = () => pick(onward.length ? onward : exits);

    if (pointer !== null) {
        rat.goal = null;

        // Once it reaches the pointer it noses around for a few cells.
        if (here === pointer) rat.sniffing = 2 + Math.floor(Math.random() * 3);
        if (rat.sniffing > 0) {
            rat.sniffing--;

            return wander();
        }

        return maze.stepTowards(here, pointer);
    }

    rat.sniffing = 0;
    if (rat.goal === null || rat.goal === here) rat.goal = pickGoal(rat);

    return maze.stepTowards(here, rat.goal);
}

const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const between = (a: Point, b: Point, t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
];

export function moveRat(
    rat: Rat,
    maze: Maze,
    seconds: number,
    pointer: number | null,
    pickGoal: (rat: Rat) => number,
) {
    const speed = pointer === null ? SPEED.wander : SPEED.chase;
    rat.speed += (speed - rat.speed) * Math.min(1, seconds * 2);

    let step = rat.speed * seconds;
    let target = centre(rat.cell);
    let length = distance(rat.from, target);

    while (rat.travelled + step >= length) {
        step -= length - rat.travelled;
        const next = nextCell(rat, maze, pointer, pickGoal);
        rat.from = target;
        rat.previous = rat.cell;
        rat.cell = next;
        rat.travelled = 0;
        target = centre(next);
        length = CELL;
    }

    rat.travelled += step;
    const spot = between(rat.from, target, rat.travelled / length);
    rat.position = between(
        rat.position,
        spot,
        1 - Math.exp(-seconds * SMOOTHING),
    );
    growTail(rat.trail, rat.position);
}

// Adds the rat's latest position to its trail, newest first, keeping the
// tail at a fixed length by cutting the oldest piece to fit.
export function growTail(trail: Point[], position: Point) {
    const [, last] = trail;
    if (!last || distance(last, position) >= 2) {
        trail.unshift([...position]);
    } else {
        trail[0] = [...position];
    }

    let kept = 0;
    for (let i = 1; i < trail.length; i++) {
        const piece = distance(trail[i - 1], trail[i]);
        if (kept + piece >= TAIL) {
            trail[i] = between(trail[i - 1], trail[i], (TAIL - kept) / piece);
            trail.length = i + 1;
            break;
        }
        kept += piece;
    }
}

const at = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// Splits the tail into equal lengths so each can fade a little more.
export function tailPieces(trail: Point[]) {
    const size = TAIL / TAIL_PIECES;
    const pieces: string[] = Array(TAIL_PIECES).fill('');
    let index = 0;
    let travelled = 0;
    let d = `M${at(trail[0])}`;

    for (let i = 1; i < trail.length && index < TAIL_PIECES; i++) {
        let start = trail[i - 1];
        const end = trail[i];
        let length = distance(start, end);

        while (
            index < TAIL_PIECES &&
            travelled + length >= (index + 1) * size
        ) {
            const cut = between(
                start,
                end,
                ((index + 1) * size - travelled) / length,
            );
            travelled += distance(start, cut);
            length = distance(cut, end);
            start = cut;
            pieces[index++] = `${d}L${at(cut)}`;
            d = `M${at(cut)}`;
        }

        travelled += length;
        d += `L${at(end)}`;
    }

    if (index < TAIL_PIECES) pieces[index] = d;

    return pieces;
}
