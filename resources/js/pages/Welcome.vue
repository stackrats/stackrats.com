<script setup lang="ts">
import OpenSource from '@/components/open-source/OpenSource.vue';
import type { OpenSourceProject } from '@/components/open-source/types';
import CircuitMaze from '@/components/stackrats-logo/CircuitMaze.vue';
import StackratsLogo from '@/components/stackrats-logo/StackratsLogo.vue';
import { useAppearance } from '@/composables/useAppearance';
import { dashboard, login, register } from '@/routes';
import '@fontsource-variable/dm-sans';
import { Head, Link } from '@inertiajs/vue3';
import { useMediaQuery } from '@vueuse/core';
import { ArrowUpRight, Moon, Sun } from 'lucide-vue-next';
import { computed } from 'vue';

defineProps<{
    canRegister: boolean;
    company: {
        name: string;
        number: string;
        nzbn: string;
        email: string;
        description: string;
    };
    projects: OpenSourceProject[];
}>();
const { appearance, updateAppearance } = useAppearance();
const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
const dark = computed(
    () =>
        appearance.value === 'dark' ||
        (appearance.value === 'system' && prefersDark.value),
);
function toggleTheme() {
    updateAppearance(dark.value ? 'light' : 'dark');
}
</script>

<template>
    <Head title="App development">
        <meta
            head-key="description"
            name="description"
            :content="company.description"
        />
    </Head>
    <div class="studio">
        <header class="wrap">
            <nav aria-label="Main">
                <a href="#services">Services</a>
                <a href="#open-source">Open source</a>
                <a href="#about">About</a>
                <a href="#contact">Contact</a>
            </nav>
            <button
                type="button"
                class="theme"
                :aria-label="
                    dark ? 'Switch to light mode' : 'Switch to dark mode'
                "
                @click="toggleTheme"
            >
                <Moon v-if="!dark" :size="19" />
                <Sun v-else :size="19" />
            </button>
        </header>
        <main>
            <section class="hero">
                <div class="logo-stage">
                    <CircuitMaze />
                    <StackratsLogo :key="String(dark)" :dark="dark" />
                </div>
                <div class="wrap">
                    <h1>
                        We build
                        <span
                            >apps<svg viewBox="0 0 210 22" aria-hidden="true">
                                <path
                                    fill="currentColor"
                                    d="M1 16Q62-6 199 6Q210 7 208 13C206 17 203 16 197 15Q110 5 5 22Q0 23 1 16Z"
                                /></svg></span
                        >.
                    </h1>
                    <p>Stackrats is a software company based in New Zealand.</p>
                    <a class="cta" :href="`mailto:${company.email}`"
                        >Get in touch
                        <ArrowUpRight :size="21" stroke-width="2.2"
                    /></a>
                </div>
            </section>

            <section id="services" class="wrap" aria-label="Services">
                <article>
                    <svg
                        class="service-icon"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                    >
                        <rect x="3" y="8" width="41" height="32" rx="4" />
                        <path
                            fill="var(--orange)"
                            d="M3 17V12Q3 8 7 8H40Q44 8 44 12V17Z"
                        />
                        <path
                            d="M9 12.5h.1M14 12.5h.1M19 12.5h.1M17 24l-5 5 5 4m13-9 5 5-5 4m-9 1 5-11"
                        />
                    </svg>
                    <h2>Web</h2>
                    <p>
                        Apps that run in any browser, such as booking systems
                        and internal tools.
                    </p>
                </article>
                <article>
                    <svg
                        class="service-icon"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                    >
                        <rect x="10" y="3" width="25" height="42" rx="5" />
                        <path d="M19 8h7m-6 32h5" />
                        <path
                            fill="var(--orange)"
                            d="M24 14h16q3 0 3 3v10q0 3-3 3h-9l-6 5v-5h-1q-3 0-3-3V17q0-3 3-3Z"
                        />
                        <path d="M28 22l3 3 6-6" />
                    </svg>
                    <h2>Mobile</h2>
                    <p>
                        Apps for iPhone and Android, from the first build to the
                        App Store and Google Play.
                    </p>
                </article>
                <article>
                    <svg
                        class="service-icon"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                    >
                        <rect x="3" y="6" width="42" height="29" rx="4" />
                        <path d="M24 35v7m-8 0h16" />
                        <path
                            fill="var(--orange)"
                            d="M11 12h13q3 0 3 3v11q0 3-3 3H11q-3 0-3-3V15q0-3 3-3Z"
                        />
                        <path d="M8 17.5h19M33 14h6m-6 6h6m-6 6h3" />
                    </svg>
                    <h2>Desktop</h2>
                    <p>
                        Apps for Linux, macOS and Windows, like Mast and
                        buildbridge below.
                    </p>
                </article>
            </section>

            <OpenSource :projects="projects" />

            <div class="wrap closing">
                <section id="about">
                    <h2>About Stack<span class="rats">rats</span></h2>
                    <p>
                        I'm Matt, the developer behind Stackrats. I design,
                        build and maintain web, mobile and desktop apps, from
                        the first plan through to launch and support.
                    </p>
                </section>
                <section id="contact">
                    <h2>Contact me</h2>
                    <a :href="`mailto:${company.email}`"
                        >{{ company.email }} <ArrowUpRight :size="25"
                    /></a>
                </section>
            </div>
        </main>
        <footer class="wrap">
            <div class="details">
                <strong>{{ company.name }}</strong>
                <span>Company No. {{ company.number }}</span>
                <span>NZBN {{ company.nzbn }}</span>
            </div>
            <Link v-if="$page.props.auth.user" :href="dashboard()"
                >Dashboard</Link
            >
            <template v-else>
                <Link :href="login()">Log in</Link>
                <Link v-if="canRegister" :href="register()">Register</Link>
            </template>
        </footer>
    </div>
</template>

<style scoped>
.studio {
    --orange: #ffa31c;
    --paper: #fffcf5;
    --ink: #202224;
    --text: #50504d;
    --line: #d9d7cf;
    --spacing: clamp(32px, 5vw, 72px);
    font-family: 'DM Sans Variable', sans-serif;
    color: var(--ink);
    background: var(--paper);
    min-height: 100vh;
    overflow-x: clip;
}
:global(.dark .studio) {
    --paper: #18191b;
    --ink: #fffaf1;
    --line: #414243;
    --text: #c7c6c1;
}
.wrap {
    width: min(86%, 1140px);
    margin-inline: auto;
}
header,
nav,
footer,
.details {
    display: flex;
    align-items: center;
}
header,
footer {
    justify-content: space-between;
}
header {
    padding-top: clamp(20px, 2vw, 32px);
}
nav {
    gap: clamp(18px, 3.5vw, 46px);
    font-weight: 600;
    letter-spacing: -0.025em;
    font-size: clamp(14px, 1.25vw, 17px);
}
nav a,
footer a {
    padding-block: 10px;
}
nav a:hover,
footer a:hover {
    text-decoration: underline;
    text-decoration-color: var(--orange);
    text-decoration-thickness: 2px;
    text-underline-offset: 5px;
}
.theme {
    width: 39px;
    height: 39px;
    display: grid;
    place-items: center;
    border: 1px solid var(--line);
    border-radius: 50%;
    cursor: pointer;
}
.theme:hover {
    border-color: var(--ink);
}
.hero {
    overflow: clip;
    padding-bottom: var(--spacing);
    text-align: center;
}
.logo-stage {
    position: relative;
    width: min(65%, 42rem);
    margin: 0 auto;
}
h1,
h2,
p {
    margin: 0;
}
h1 {
    font-size: clamp(30px, 3.8vw, 50px);
    line-height: 1.08;
    text-wrap: balance;
    letter-spacing: -0.055em;
    word-spacing: 0.025em;
    font-weight: 720;
}
h1 span {
    position: relative;
}
h1 svg {
    position: absolute;
    width: 108%;
    left: -4%;
    bottom: -8%;
    color: var(--orange);
}
p {
    font-size: clamp(15px, 1.32vw, 18px);
    line-height: 1.55;
    color: var(--text);
    letter-spacing: -0.015em;
    text-wrap: pretty;
}
.hero p {
    margin: 1.2em auto 1.5em;
    text-wrap: balance;
    font-size: clamp(16px, 1.5vw, 20px);
    line-height: 1.43;
}
.cta {
    display: inline-flex;
    align-items: center;
    gap: 1.2em;
    background: var(--orange);
    color: #202224;
    border-radius: 100px;
    padding: 0.92em 1.5em;
    font-weight: 720;
    font-size: clamp(15px, 1.3vw, 18px);
    letter-spacing: -0.02em;
    transition: background 0.2s;
}
.cta:hover {
    background: #ffb84f;
}
#services,
.closing,
footer {
    border-top: 1px solid var(--line);
}
#services,
.closing {
    display: grid;
    padding-block: var(--spacing);
}
.service-icon {
    width: clamp(36px, 3.7vw, 48px);
    height: auto;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    margin-bottom: 1.3em;
}
h2 {
    font-weight: 730;
    font-size: clamp(21px, 2.1vw, 29px);
    line-height: 1.15;
    letter-spacing: -0.045em;
    margin-bottom: 0.5em;
}
#services,
.closing {
    grid-template-columns: 1fr 1fr;
    gap: 10%;
}
#services {
    grid-template-columns: repeat(3, 1fr);
    gap: 6%;
}
.closing h2 {
    font-size: clamp(25px, 2.7vw, 38px);
}
.rats {
    color: var(--orange);
}
#contact a {
    display: inline-flex;
    align-items: center;
    gap: 0.3em;
    /* Its larger text sits on the line of About's first line of text. */
    margin-top: -0.34em;
    font-size: clamp(20px, 2vw, 27px);
    font-weight: 650;
    letter-spacing: -0.04em;
    border-bottom: 3px solid var(--orange);
}
#contact a:hover {
    border-color: var(--ink);
}
footer {
    padding-block: 25px;
    font-size: clamp(12px, 1.1vw, 15px);
    color: var(--text);
    gap: 1em;
}
footer a {
    font-weight: 600;
    white-space: nowrap;
}
.details {
    flex-wrap: wrap;
    gap: 0.4em 1.7em;
    margin-right: auto;
}
strong {
    color: var(--ink);
}
@media (max-width: 900px) {
    .wrap {
        width: 90%;
    }
    .details {
        column-gap: 1em;
    }
    .logo-stage {
        width: 78%;
    }
    #services,
    .closing {
        gap: 5%;
    }
}
@media (max-width: 670px) {
    .wrap {
        max-width: 490px;
        width: 88%;
    }
    header {
        padding-top: 14px;
    }
    nav {
        gap: clamp(14px, 4.5vw, 26px);
    }
    .logo-stage {
        width: 96%;
        margin-block: 1.25rem 0.75rem;
    }
    h1 {
        font-size: clamp(24px, 7vw, 34px);
    }
    .hero p {
        max-width: 24em;
    }
    #services,
    .closing {
        grid-template-columns: 1fr;
        gap: 32px;
    }
    article {
        display: grid;
        grid-template-columns: 42px 1fr;
        column-gap: 14px;
    }
    .service-icon {
        grid-row: span 2;
        margin: 0;
    }
    footer {
        align-items: start;
    }
    footer a {
        padding: 0;
    }
    .details {
        flex-direction: column;
        align-items: start;
    }
}
</style>
