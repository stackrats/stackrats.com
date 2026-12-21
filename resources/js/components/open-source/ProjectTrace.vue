<script setup lang="ts">
import {
    useIntersectionObserver,
    useMounted,
    usePreferredReducedMotion,
    useRafFn,
    useResizeObserver,
} from '@vueuse/core';
import { computed, ref, shallowRef, useTemplateRef, watch } from 'vue';
import type { Point } from '../stackrats-logo/maze';
import { growTail, TAIL_PIECES, tailPieces } from '../stackrats-logo/mazeRats';
import type { Trace } from './trace';
import { buildTrace, pointAt, tracePath } from './trace';

// Which project's node the rat should run to, while one is pointed at.
const props = defineProps<{ focus: number | null }>();
// The rat has reached a project's node.
const emit = defineEmits<{ arrive: [project: number] }>();

const SPEED = { patrol: 150, chase: 280 };
// Seconds the rat waits at each node on its rounds.
const PAUSE = 1.8;
// How quickly the drawn rat catches up with its spot on the track.
const SMOOTHING = 14;

// The tail thins and fades towards its end, as in the maze.
const tail = Array.from({ length: TAIL_PIECES }, (_, i) => ({
    opacity: +(0.85 * (1 - i / TAIL_PIECES)).toFixed(2),
    width: +(2.4 - (1.4 * i) / TAIL_PIECES).toFixed(2),
}));

const svg = useTemplateRef<SVGSVGElement>('svg');
const head = useTemplateRef<SVGCircleElement>('head');
const pieces = useTemplateRef<SVGPathElement[]>('piece');
const trace = shallowRef<Trace | null>(null);
const mounted = useMounted();
const visible = ref(false);
const motion = usePreferredReducedMotion();
const animate = computed(
    () => mounted.value && motion.value !== 'reduce' && trace.value !== null,
);

const rat = {
    along: 0,
    position: [0, 0] as Point,
    trail: [] as Point[],
    // The next node on its rounds, and the one it's sitting at.
    next: 0,
    at: -1,
    waiting: 0,
};

function place(along: number) {
    rat.along = along;
    rat.position = pointAt(trace.value!, along);
    rat.trail = [[...rat.position]];
}

// The nodes are the projects' own, so the track is measured from the page.
function measure() {
    const box = svg.value?.getBoundingClientRect();
    const nodes = [
        ...(svg.value?.parentElement?.querySelectorAll('[data-node]') ?? []),
    ].map((node): Point => {
        const { left, top, width, height } = node.getBoundingClientRect();

        return [left + width / 2 - box!.left, top + height / 2 - box!.top];
    });

    if (!box || !nodes.length) return;

    const before = trace.value;
    trace.value = buildTrace(nodes, box.width, box.height);
    place(before ? (rat.along / before.length) * trace.value.length : 0);
}

useResizeObserver(svg, measure);

function arrive(project: number) {
    rat.at = project;
    emit('arrive', project);
}

function step(seconds: number) {
    const track = trace.value!;
    const chasing = props.focus !== null;
    let goal: number;

    if (chasing) {
        goal = track.stops[props.focus!];
        rat.next = props.focus! + 1;
        rat.waiting = 0;
    } else if (rat.waiting > 0) {
        rat.waiting -= seconds;
        goal = rat.along;
    } else {
        goal = track.stops[rat.next] ?? track.length;
    }

    const stride = (chasing ? SPEED.chase : SPEED.patrol) * seconds;
    if (Math.abs(goal - rat.along) > stride) {
        rat.along += Math.sign(goal - rat.along) * stride;
        if (rat.at !== -1 && Math.abs(goal - rat.along) > 1) rat.at = -1;
    } else if (chasing) {
        rat.along = goal;
        if (rat.at !== props.focus) arrive(props.focus!);
    } else if (rat.waiting <= 0) {
        rat.along = goal;
        if (rat.next < track.stops.length) {
            arrive(rat.next++);
            rat.waiting = PAUSE;
        } else {
            // Off the far end, and back in from the start.
            rat.next = 0;
            place(0);
            return;
        }
    }

    const spot = pointAt(track, rat.along);
    const catchUp = 1 - Math.exp(-seconds * SMOOTHING);
    rat.position = [
        rat.position[0] + (spot[0] - rat.position[0]) * catchUp,
        rat.position[1] + (spot[1] - rat.position[1]) * catchUp,
    ];
    growTail(rat.trail, rat.position);
}

const { pause, resume } = useRafFn(
    ({ delta }) => {
        step(Math.min(delta, 50) / 1000);

        tailPieces(rat.trail).forEach((d, i) =>
            pieces.value?.[i]?.setAttribute('d', d),
        );
        head.value?.setAttribute('cx', rat.position[0].toFixed(1));
        head.value?.setAttribute('cy', rat.position[1].toFixed(1));
    },
    { immediate: false },
);

useIntersectionObserver(svg, ([entry]) => {
    visible.value = entry?.isIntersecting ?? false;
});

watch(
    () => animate.value && visible.value,
    (running) => (running ? resume() : pause()),
);
</script>

<template>
    <svg
        ref="svg"
        class="trace"
        :class="{ vertical: trace?.vertical }"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
    >
        <path v-if="trace" class="track" :d="tracePath(trace)" />
        <g v-if="animate" class="rat">
            <path
                v-for="(piece, i) in tail"
                ref="piece"
                :key="i"
                :stroke-opacity="piece.opacity"
                :stroke-width="piece.width"
            />
            <circle ref="head" r="3" cx="-50" cy="-50" />
        </g>
    </svg>
</template>

<style scoped>
/* The trace spans the page so the track can run in from its edges. */
.trace {
    position: absolute;
    top: 0;
    left: calc(50% - 50vw);
    width: 100vw;
    height: 100%;
    max-width: none;
    pointer-events: none;
    mask-image: linear-gradient(
        to right,
        transparent,
        black 9% 91%,
        transparent
    );
}
.trace.vertical {
    mask-image: linear-gradient(
        transparent,
        black 24px calc(100% - 24px),
        transparent
    );
}
.track {
    stroke: var(--line);
    stroke-width: 1.5;
}
.rat {
    stroke: var(--orange);
    fill: var(--orange);
}
.rat path {
    stroke-linecap: butt;
    fill: none;
}
.rat circle {
    stroke: none;
}
</style>
