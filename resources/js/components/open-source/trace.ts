// A circuit track through the projects' nodes, in the trace's own pixels.
// It runs across the page when the projects sit side by side, and down
// their left edge when they're stacked.
import type { Point } from '../stackrats-logo/maze';

// How far the track steps aside between two nodes.
const JOG = 13;

export type Trace = {
    points: Point[];
    // How far along the track each point is.
    distances: number[];
    // How far along the track each node is.
    stops: number[];
    length: number;
    vertical: boolean;
};

const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// From a to b along one axis, stepping aside by `jog` at 45° a third of
// the way and back again two thirds of the way.
function connect(a: Point, b: Point, jog: number, vertical: boolean): Point[] {
    // Work as if the track runs along x, then swap back for a vertical one.
    const flip = ([x, y]: Point): Point => (vertical ? [y, x] : [x, y]);
    const [ax, ay] = flip(a);
    const [bx, by] = flip(b);
    const run = bx - ax;
    const way = Math.sign(run) || 1;
    const out = ax + run / 3;
    const back = bx - run / 3;

    return (
        [
            [out, ay],
            [out + way * Math.abs(jog), ay + jog],
            [back - way * Math.abs(by - ay - jog), ay + jog],
            [back, by],
            [bx, by],
        ] as Point[]
    ).map(flip);
}

export function buildTrace(nodes: Point[], width: number, height: number) {
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const vertical =
        Math.abs(last[1] - first[1]) > Math.abs(last[0] - first[0]);
    const start: Point = vertical ? [first[0], 0] : [0, first[1]];
    const end: Point = vertical ? [last[0], height] : [width, last[1]];

    const points: Point[] = [start, first];
    // Which of the points are nodes.
    const stops = [1];
    nodes.slice(1).forEach((node, i) => {
        points.push(...connect(nodes[i], node, i % 2 ? JOG : -JOG, vertical));
        stops.push(points.length - 1);
    });
    points.push(end);

    const distances = [0];
    points
        .slice(1)
        .forEach((point, i) =>
            distances.push(distances[i] + distance(points[i], point)),
        );

    return {
        points,
        distances,
        stops: stops.map((index) => distances[index]),
        length: distances[distances.length - 1],
        vertical,
    } satisfies Trace;
}

export function pointAt(trace: Trace, along: number): Point {
    const { points, distances } = trace;
    const i = distances.findIndex((d) => d >= along);
    if (i === -1) return [...points[points.length - 1]];
    if (i === 0) return [...points[0]];

    const a = points[i - 1];
    const b = points[i];
    const t =
        (along - distances[i - 1]) / (distances[i] - distances[i - 1] || 1);

    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

export const tracePath = (trace: Trace) =>
    trace.points
        .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
        .join('');
