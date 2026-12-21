<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core';
import { ArrowUpRight, Star } from 'lucide-vue-next';
import { ref, useTemplateRef } from 'vue';
import buildbridge from '../../../images/projects/buildbridge.svg?raw';
import laranative from '../../../images/projects/laranative.svg?raw';
import mast from '../../../images/projects/mast.svg?raw';
import ProjectTerminal from './ProjectTerminal.vue';
import ProjectTrace from './ProjectTrace.vue';
import type { OpenSourceProject } from './types';
import { ago } from './types';

const props = defineProps<{ projects: OpenSourceProject[] }>();

const marks: Record<string, string> = {
    'stackrats/mast': mast,
    'stackrats/laranative': laranative,
    'stackrats/buildbridge': buildbridge,
};
// LaraNative's mark is already its own tile.
const tiled = (repo: string) => repo !== 'stackrats/laranative';
const host = (url: string) => new URL(url).host;

// The project pointed at, which the rat runs to, and the one it's at.
const focus = ref<number | null>(null);
const active = ref<number | null>(null);

function point(event: PointerEvent, project: number | null) {
    if (event.pointerType === 'mouse') focus.value = project;
}

// The terminals type, one after another, once the projects come into view.
const typing = ref(props.projects.map(() => false));
const grid = useTemplateRef<HTMLElement>('grid');
const { stop } = useIntersectionObserver(
    grid,
    ([entry]) => {
        if (!entry?.isIntersecting) return;
        stop();
        typing.value.forEach((_, i) =>
            setTimeout(() => (typing.value[i] = true), 300 + i * 700),
        );
    },
    { threshold: 0.25 },
);
</script>

<template>
    <section id="open-source" class="wrap" aria-labelledby="open-source-title">
        <div class="intro">
            <h2 id="open-source-title">Open source</h2>
            <p>
                Tools we build in the open, free to use under the MIT licence.
                Together they take an app from your computer to the app stores.
            </p>
        </div>
        <div ref="grid" class="projects">
            <ProjectTrace :focus="focus" @arrive="active = $event" />
            <article
                v-for="(project, i) in projects"
                :key="project.repo"
                class="project"
                :class="{ active: active === i }"
                @pointerenter="point($event, i)"
                @pointerleave="point($event, null)"
                @focusin="focus = i"
                @focusout="focus = null"
            >
                <span class="node" data-node />
                <p class="stage">
                    <span>{{ String(i + 1).padStart(2, '0') }}</span>
                    {{ project.stage }}
                </p>
                <div class="title">
                    <span
                        class="mark"
                        :class="{ tile: tiled(project.repo) }"
                        v-html="marks[project.repo]"
                    />
                    <h3>{{ project.name }}</h3>
                    <p v-if="project.version" class="release">
                        <a :href="project.releaseUrl ?? project.url">{{
                            project.version
                        }}</a>
                        <template v-if="project.releasedAt">
                            · released {{ ago(project.releasedAt) }}</template
                        >
                    </p>
                </div>
                <p class="summary">{{ project.summary }}</p>
                <ProjectTerminal
                    :lines="project.terminal"
                    :start="typing[i]"
                    :active="active === i"
                />
                <p class="links">
                    <a v-if="project.website" :href="project.website"
                        >{{ host(project.website) }}
                        <ArrowUpRight :size="17" stroke-width="2.2"
                    /></a>
                    <a :href="project.url"
                        >GitHub
                        <span
                            v-if="project.stars"
                            class="stars"
                            :aria-label="`${project.stars} stars`"
                            ><Star :size="13" stroke-width="2.4" />{{
                                project.stars
                            }}</span
                        >
                        <ArrowUpRight :size="17" stroke-width="2.2"
                    /></a>
                </p>
            </article>
        </div>
    </section>
</template>

<style scoped>
/* Type as in the rest of the page. */
h2,
h3,
p {
    margin: 0;
}
p {
    font-size: clamp(15px, 1.32vw, 18px);
    line-height: 1.55;
    color: var(--text);
    letter-spacing: -0.015em;
    text-wrap: pretty;
}
#open-source {
    border-top: 1px solid var(--line);
    padding-block: var(--spacing);
}
.intro {
    max-width: 36em;
    margin-bottom: clamp(28px, 3.5vw, 48px);
}
h2 {
    margin-bottom: 0.5em;
    font-size: clamp(25px, 2.7vw, 38px);
    font-weight: 730;
    line-height: 1.15;
    letter-spacing: -0.045em;
}
.projects {
    position: relative;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 5%;
    padding-top: 22px;
}
/* Without JavaScript there's no measured track, just a line. */
.projects::before {
    content: '';
    position: absolute;
    top: 28px;
    left: 0;
    right: 0;
    border-top: 1.5px solid var(--line);
}
.js .projects::before {
    display: none;
}
.project {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 18px;
}
.node {
    position: absolute;
    top: 0;
    left: 0;
    width: 13px;
    height: 13px;
    border: 1.5px solid var(--line);
    border-radius: 50%;
    background: var(--paper);
    transition:
        background 0.3s,
        border-color 0.3s;
}
.active .node {
    background: var(--orange);
    border-color: var(--orange);
}
.stage {
    margin-top: 24px;
    font-size: 14px;
    font-weight: 650;
    letter-spacing: -0.01em;
    color: var(--ink);
}
.stage span {
    margin-right: 0.5em;
    color: var(--text);
    transition: color 0.3s;
}
.active .stage span {
    color: var(--orange);
}
.title {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 14px;
    align-items: center;
}
.mark {
    grid-row: span 2;
    display: grid;
    width: 48px;
    height: 48px;
}
.mark.tile {
    padding: 11px;
    border-radius: 14px;
    background: var(--ink);
    color: var(--paper);
}
.mark :deep(svg) {
    width: 100%;
    height: 100%;
}
h3 {
    font-size: clamp(20px, 1.8vw, 24px);
    font-weight: 730;
    letter-spacing: -0.04em;
    line-height: 1.1;
}
.release {
    font-size: 13px;
    line-height: 1.4;
    margin-top: 0.25em;
}
.release a {
    font-weight: 650;
    color: var(--ink);
}
.release a:hover,
.links a:hover {
    text-decoration: underline;
    text-decoration-color: var(--orange);
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
}
.summary {
    font-size: clamp(15px, 1.2vw, 17px);
}
.links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4em 1.4em;
    margin-top: auto;
    font-weight: 650;
    font-size: clamp(15px, 1.2vw, 17px);
    letter-spacing: -0.02em;
    color: var(--ink);
}
.links a {
    display: inline-flex;
    align-items: center;
    gap: 0.3em;
}
.stars {
    display: inline-flex;
    align-items: center;
    gap: 0.2em;
    padding: 0.05em 0.5em;
    border: 1px solid var(--line);
    border-radius: 100px;
    font-size: 0.85em;
}
/* Stacked, with the track running down their left. */
@media (max-width: 960px) {
    .projects {
        grid-template-columns: minmax(0, 1fr);
        gap: 56px;
        padding-top: 30px;
    }
    .projects::before {
        top: 0;
        bottom: 0;
        left: 6px;
        right: auto;
        border-top: 0;
        border-left: 1.5px solid var(--line);
    }
    .project {
        padding-left: 40px;
    }
    .stage {
        margin-top: -3px;
    }
}
/* Each project's story beside its commands. */
@media (min-width: 671px) and (max-width: 960px) {
    .project {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
        grid-template-areas:
            'stage stage'
            'title terminal'
            'summary terminal'
            'links terminal';
        align-items: start;
        gap: 18px 6%;
    }
    .stage {
        grid-area: stage;
    }
    .title {
        grid-area: title;
    }
    .summary {
        grid-area: summary;
    }
    .project > .terminal {
        grid-area: terminal;
    }
    .links {
        grid-area: links;
        align-self: end;
    }
}
@media (max-width: 670px) {
    .project {
        padding-left: 30px;
    }
}
</style>
