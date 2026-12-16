import { createInertiaApp } from '@inertiajs/vue3';
import createServer from '@inertiajs/vue3/server';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import type { App } from 'vue';
import { createSSRApp, DefineComponent, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

const escapeAttribute = (value: string) =>
    value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

// Inertia 2 hands Vue the rendered page as a promise, which Vue 3.5.47 no
// longer waits for, so pages came out as "[object Promise]". The page is
// rendered here instead and wrapped the way Inertia would. Inertia 3 fixes
// this, so the workaround can go when upgrading.
createServer(
    async (page) => {
        let app: App | undefined;
        let head: string[] = [];

        await createInertiaApp({
            page,
            title: (title) => (title ? `${title} - ${appName}` : appName),
            resolve: (name) =>
                resolvePageComponent(
                    `./pages/${name}.vue`,
                    import.meta.glob<DefineComponent>('./pages/**/*.vue'),
                ),
            setup: ({ App, props, plugin }) => {
                app = createSSRApp({
                    render: () =>
                        h(App, {
                            ...props,
                            onHeadUpdate: (elements: string[]) =>
                                (head = elements),
                        }),
                }).use(plugin);
            },
        });

        const body = await renderToString(app!);

        return {
            head,
            body: `<div id="app" data-page="${escapeAttribute(JSON.stringify(page))}">${body}</div>`,
        };
    },
    { cluster: true },
);
