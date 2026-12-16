<script lang="ts" setup>
import { Vue3Lottie } from 'vue3-lottie';
import StackratsTypeDark from '../../../animations/json/stackrats-type-dark.json';
import StackratsTypeLight from '../../../animations/json/stackrats-type-light.json';
import { useLogoAnimation } from './useLogoAnimation';

defineProps<{ dark: boolean }>();
const { player, autoplay, showStillFrame, toggleDirection, handleCompleted } =
    useLogoAnimation();
</script>

<template>
    <button
        type="button"
        aria-label="Replay Stackrats wordmark animation"
        class="cursor-pointer"
        @click="toggleDirection"
    >
        <Vue3Lottie
            ref="player"
            :animation-data="dark ? StackratsTypeDark : StackratsTypeLight"
            :auto-play="autoplay"
            @on-animation-loaded="showStillFrame"
            no-margin
            :loop="1"
            @on-complete="handleCompleted"
        />
    </button>
</template>
