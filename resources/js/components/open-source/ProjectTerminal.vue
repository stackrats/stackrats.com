<script setup lang="ts">
import {
    useIntervalFn,
    useMounted,
    usePreferredReducedMotion,
} from '@vueuse/core';
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';

const props = defineProps<{
    lines: string[];
    // Typing starts once this is true.
    start: boolean;
    // The rat is here: the cursor blinks.
    active: boolean;
}>();

const total = computed(() => props.lines.join('').length);
// The page is drawn with every line typed, and stays that way for anyone
// who prefers less motion.
const typed = ref(total.value);
const motion = usePreferredReducedMotion();

const shown = computed(() => {
    let left = typed.value;

    return props.lines.map((line) => {
        const text = line.slice(0, Math.max(left, 0));
        left -= line.length;

        return text;
    });
});
const cursorLine = computed(() => {
    const line = shown.value.findIndex((text, i) => text !== props.lines[i]);

    return line === -1 ? props.lines.length - 1 : line;
});

const { pause, resume } = useIntervalFn(
    () => {
        typed.value++;
        if (typed.value >= total.value) pause();
    },
    24,
    { immediate: false },
);

onMounted(() => {
    if (motion.value !== 'reduce' && !props.start) typed.value = 0;
});
watch(
    () => props.start,
    (start) => {
        if (start && typed.value < total.value) resume();
    },
    { immediate: true },
);

// A copy button, as on laranative.com: it copies the commands, without the
// shell's `$`, and shows a tick for a moment. Without JavaScript there's no
// button, and the commands can still be selected.
const mounted = useMounted();
const commands = useTemplateRef<HTMLElement>('commands');
const copied = ref(false);
const label = ref('Copy');
let reset: ReturnType<typeof setTimeout> | undefined;

// The clipboard API needs HTTPS (or localhost), and the browser can refuse
// it: then the older way.
async function write(value: string) {
    try {
        await navigator.clipboard.writeText(value);
    } catch {
        const area = document.createElement('textarea');
        area.value = value;
        area.setAttribute('readonly', '');
        area.style.cssText =
            'position: fixed; top: 0; left: -9999px; opacity: 0';
        document.body.append(area);
        area.select();
        const done = document.execCommand('copy');
        area.remove();
        if (!done) throw new Error('Copying is turned off');
    }
}

async function copy() {
    clearTimeout(reset);
    try {
        await write(props.lines.join('\n'));
        copied.value = true;
        label.value = 'Copied';
    } catch {
        // Neither would: the commands are selected instead, for Ctrl+C (the
        // prompts can't be).
        getSelection()?.selectAllChildren(commands.value!);
        label.value = 'Selected: press Ctrl+C to copy';
    }
    reset = setTimeout(() => {
        copied.value = false;
        label.value = 'Copy';
    }, 1600);
}
</script>

<template>
    <div class="terminal" :class="{ active }">
        <!-- The untyped rest of each line is there but unseen, so the box
             keeps its size while typing. -->
        <div ref="commands" class="commands">
            <code v-for="(line, i) in lines" :key="i"
                ><span
                    class="prompt"
                    :class="{ later: i > cursorLine }"
                    aria-hidden="true"
                    >$ </span
                >{{ shown[i]
                }}<span
                    v-if="i === cursorLine"
                    class="cursor"
                    aria-hidden="true"
                /><span class="rest">{{
                    line.slice(shown[i].length)
                }}</span></code
            >
        </div>
        <button
            v-if="mounted"
            type="button"
            class="copy"
            :class="{ copied }"
            :aria-label="label"
            @click="copy"
        >
            <svg v-if="copied" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" />
                <path
                    d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"
                />
            </svg>
        </button>
    </div>
</template>

<style scoped>
.terminal {
    position: relative;
    /* Room on the right for the copy button. */
    padding: 1em 3.4em 1em 1.15em;
    border-radius: 12px;
    background: #202224;
    color: #fffaf1;
    font-family:
        ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace;
    font-size: 13px;
    line-height: 1.5;
}
.dark .terminal {
    background: #232527;
    box-shadow: inset 0 0 0 1px var(--line);
}
.commands {
    display: grid;
    gap: 0.35em;
}
code {
    min-height: 1.5em;
    padding-left: 2ch;
    text-indent: -2ch;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}
.later {
    visibility: hidden;
}
.rest {
    color: transparent;
}
.prompt {
    color: #8b8a85;
    transition: color 0.3s;
    user-select: none;
}
.active .prompt {
    color: var(--orange);
}
/* Takes no room, so typing never moves where a line wraps. */
.cursor {
    position: relative;
    display: inline-block;
    width: 0;
    height: 1.15em;
    vertical-align: text-bottom;
}
.cursor::after {
    content: '';
    position: absolute;
    inset: 0 auto 0 1px;
    width: 0.6em;
    background: currentColor;
    opacity: 0.35;
}
.active .cursor::after {
    background: var(--orange);
    opacity: 1;
    animation: blink 1.1s steps(1) infinite;
}
.copy {
    position: absolute;
    top: 8px;
    right: 8px;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 6px;
    color: rgb(255 250 241 / 0.45);
    cursor: pointer;
    transition:
        color 0.2s,
        background 0.2s;
}
.copy:hover {
    color: #fffaf1;
    background: rgb(255 250 241 / 0.08);
}
.copy:focus-visible {
    outline: 2px solid var(--orange);
}
.copy.copied {
    color: var(--orange);
}
.copy svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
}
.copy.copied svg {
    stroke-width: 2.4;
}
@keyframes blink {
    50% {
        opacity: 0;
    }
}
@media (prefers-reduced-motion: reduce) {
    .active .cursor::after {
        animation: none;
    }
}
</style>
