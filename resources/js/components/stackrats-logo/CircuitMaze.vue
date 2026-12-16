<script setup lang="ts">
import {
    useEventListener,
    useIntersectionObserver,
    usePreferredReducedMotion,
    useRafFn,
} from '@vueuse/core';
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
import type { Point } from './maze';
import { buildMaze, cellAt, centre } from './maze';
import type { Rat } from './mazeRats';
import { createRat, moveRat, pick, TAIL_PIECES, tailPieces } from './mazeRats';

const WIDTH = 1536;
const maze = buildMaze(3946);

// The tail thins and fades towards its end.
const tail = Array.from({ length: TAIL_PIECES }, (_, i) => ({
    opacity: +(0.85 * (1 - i / TAIL_PIECES)).toFixed(2),
    width: +(2.4 - (1.4 * i) / TAIL_PIECES).toFixed(2),
}));

// One rat comes in from each side.
const rats: Rat[] = [
    createRat([-24, centre(cellAt(0, 8))[1]], cellAt(0, 8)),
    createRat([WIDTH + 24, centre(cellAt(47, 6))[1]], cellAt(47, 6)),
];

const svg = useTemplateRef<SVGSVGElement>('svg');
const ratElements = useTemplateRef<SVGGElement[]>('rat');
const mounted = ref(false);
const visible = ref(false);
const motion = usePreferredReducedMotion();
const animate = computed(() => mounted.value && motion.value !== 'reduce');

function bounds() {
    const box = svg.value!.getBoundingClientRect();

    return { box, scale: WIDTH / box.width };
}

// With a mouse over the maze, both rats find their way to it.
let pointer: number | null = null;
let client: Point | null = null;

function follow() {
    if (!client || !svg.value) {
        pointer = null;
        return;
    }

    const { box, scale } = bounds();
    const point: Point = [
        (client[0] - box.left) * scale,
        (client[1] - box.top) * scale,
    ];
    const over =
        point[0] >= 0 &&
        point[0] <= WIDTH &&
        point[1] >= -24 &&
        point[1] <= 418;
    pointer = over ? maze.cellNear(point) : null;
}

useEventListener(
    'pointermove',
    (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        client = [event.clientX, event.clientY];
        follow();
    },
    { passive: true },
);
useEventListener('scroll', follow, { passive: true });
useEventListener('pointerout', (event: PointerEvent) => {
    if (event.relatedTarget) return;
    client = null;
    pointer = null;
});

// Otherwise each rat wanders between spots on its own side of the logo,
// keeping to the part of the maze that's on screen.
function pickGoal(rat: Rat) {
    const { box, scale } = bounds();
    const left = Math.max(0, -box.left * scale) + 120;
    const right = Math.min(WIDTH, (window.innerWidth - box.left) * scale) - 120;
    const side = rat === rats[0] ? -1 : 1;
    const spots = maze.cells.filter((cell) => {
        const [x, y] = centre(cell);

        return (
            cell !== rat.cell &&
            x > left &&
            x < right &&
            y > 40 &&
            y < 360 &&
            (x - WIDTH / 2) * side > 0
        );
    });

    return pick(spots.length ? spots : maze.cells);
}

let drawn: { tail: SVGPathElement[]; head: SVGCircleElement }[] = [];

const { pause, resume } = useRafFn(
    ({ delta }) => {
        if (!drawn.length) {
            drawn = (ratElements.value ?? []).map((group) => ({
                tail: [...group.querySelectorAll('path')],
                head: group.querySelector('circle')!,
            }));
        }

        const seconds = Math.min(delta, 50) / 1000;

        rats.forEach((rat, i) => {
            moveRat(rat, maze, seconds, pointer, pickGoal);

            const parts = drawn[i];
            if (!parts) return;
            tailPieces(rat.trail).forEach((d, j) =>
                parts.tail[j].setAttribute('d', d),
            );
            parts.head.setAttribute('cx', rat.position[0].toFixed(1));
            parts.head.setAttribute('cy', rat.position[1].toFixed(1));
        });
    },
    { immediate: false },
);

useIntersectionObserver(svg, ([entry]) => {
    visible.value = entry?.isIntersecting ?? false;
});

watch(animate, () => (drawn = []));
watch(
    () => animate.value && visible.value,
    (running) => (running ? resume() : pause()),
);

onMounted(() => (mounted.value = true));
</script>

<template>
    <svg
        ref="svg"
        class="circuit"
        viewBox="0 0 1536 394"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
    >
        <defs>
            <!-- Strongest beside the logo, fading out towards the edges. -->
            <radialGradient
                id="maze-glow"
                gradientUnits="userSpaceOnUse"
                cx="768"
                cy="197"
                r="768"
                gradientTransform="matrix(1 0 0 .45 0 108.35)"
            >
                <stop offset=".22" stop-color="#fff" />
                <stop offset=".6" stop-color="#fff" stop-opacity=".55" />
                <stop offset=".92" stop-color="#fff" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="maze-hole">
                <stop offset=".72" />
                <stop offset="1" stop-opacity="0" />
            </radialGradient>
            <mask
                id="maze-clear"
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="1536"
                height="394"
            >
                <rect width="1536" height="394" fill="url(#maze-glow)" />
                <ellipse
                    cx="768"
                    cy="112"
                    rx="112"
                    ry="112"
                    fill="url(#maze-hole)"
                />
                <ellipse
                    cx="768"
                    cy="268"
                    rx="340"
                    ry="104"
                    fill="url(#maze-hole)"
                />
            </mask>
            <!-- The rats fade in and out at the far edges. -->
            <linearGradient
                id="maze-edges"
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2="1536"
                y1="0"
                y2="0"
            >
                <stop offset="0" stop-color="#fff" stop-opacity="0" />
                <stop offset=".14" stop-color="#fff" />
                <stop offset=".86" stop-color="#fff" />
                <stop offset="1" stop-color="#fff" stop-opacity="0" />
            </linearGradient>
            <mask
                id="maze-rats"
                maskUnits="userSpaceOnUse"
                x="0"
                y="-20"
                width="1536"
                height="434"
            >
                <rect
                    y="-20"
                    width="1536"
                    height="434"
                    fill="url(#maze-edges)"
                />
            </mask>
        </defs>
        <path class="walls" :d="maze.walls" mask="url(#maze-clear)" />
        <g v-if="animate" class="rats" mask="url(#maze-rats)">
            <g v-for="n in rats.length" ref="rat" :key="n">
                <path
                    v-for="(piece, i) in tail"
                    :key="i"
                    :stroke-opacity="piece.opacity"
                    :stroke-width="piece.width"
                />
                <circle r="3" cx="-50" cy="-50" />
            </g>
        </g>
    </svg>
</template>

<style scoped>
.circuit {
    position: absolute;
    width: calc(100% * 1536 / 672);
    max-width: none;
    left: 50%;
    transform: translateX(-50%);
    top: 0;
    pointer-events: none;
    mask-image: linear-gradient(transparent, black 14% 80%, transparent);
}
.walls {
    stroke: var(--line);
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
}
.rats {
    stroke: var(--orange);
    fill: var(--orange);
}
.rats path {
    fill: none;
    stroke-linecap: butt;
}
.rats circle {
    stroke: none;
}
</style>
