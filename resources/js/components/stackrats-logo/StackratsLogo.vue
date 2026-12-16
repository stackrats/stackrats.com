<script lang="ts" setup>
import StackratsLogoIcon from './StackratsLogoIcon.vue';
import StackratsLogoType from './StackratsLogoType.vue';

defineProps<{ dark: boolean }>();
</script>

<template>
    <div class="logo" role="group" aria-label="Stackrats">
        <StackratsLogoIcon class="symbol" :dark="dark" />
        <StackratsLogoType class="word" :dark="dark" />
    </div>
</template>

<style scoped>
.logo {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
}
/* Both animations include transparent space around the artwork. */
.symbol {
    width: 33.333%;
    aspect-ratio: 1;
    margin-bottom: -12%;
}
.word {
    width: 100%;
    margin-top: 8%;
    aspect-ratio: 5800 / 1696;
    position: relative;
}
.word :deep(.lottie-animation-container),
.word :deep(.logo-still) {
    position: absolute;
    inset: auto 0 0;
    height: auto;
    aspect-ratio: 5800 / 2160;
    pointer-events: none;
}
/* The still logo is drawn on the server and shown without JavaScript. */
:global(.logo-still) {
    display: block;
    width: 100%;
    height: 100%;
}
:global(.logo-still-dark),
:global(.dark .logo-still-light) {
    display: none;
}
:global(.dark .logo-still-dark) {
    display: block;
}
/* With JavaScript, the animation draws the logo in instead. */
:global(.js .logo-still) {
    visibility: hidden;
}
</style>
