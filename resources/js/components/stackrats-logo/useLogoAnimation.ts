import { useMounted, usePreferredReducedMotion } from '@vueuse/core';
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import type { Vue3Lottie } from 'vue3-lottie';

// Lottie only works in a browser, so it loads once the page is running
// there. Until then, and without JavaScript, the logo is a still image.
export const LottiePlayer = defineAsyncComponent(() =>
    import('vue3-lottie').then((module) => module.Vue3Lottie),
);

export function useLogoAnimation() {
    const player = ref<InstanceType<typeof Vue3Lottie> | null>(null);
    const mounted = useMounted();
    const motion = usePreferredReducedMotion();
    const autoplay = computed(() => motion.value !== 'reduce');
    let reversing = false;

    function showStillFrame() {
        if (autoplay.value || !player.value) return;

        const frames = player.value.getDuration(true);
        if (frames) {
            reversing = false;
            player.value.goToAndStop(frames - 1);
        }
    }

    // Clicking either half rewinds it, then plays back to the finished logo.
    function toggleDirection() {
        if (!player.value) return;

        reversing = !reversing;
        player.value.setDirection(reversing ? 'reverse' : 'forward');
        player.value.play();
    }

    function handleCompleted() {
        if (reversing) toggleDirection();
    }

    watch(autoplay, showStillFrame);

    return {
        mounted,
        player,
        autoplay,
        showStillFrame,
        toggleDirection,
        handleCompleted,
    };
}
