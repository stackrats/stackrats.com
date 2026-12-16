<script lang="ts" setup>
import { Vue3Lottie } from 'vue3-lottie';
import StackratsIconDark from '../../../animations/json/stackrats-icon-dark.json';
import StackratsIconLight from '../../../animations/json/stackrats-icon-light.json';
import { useLogoAnimation } from './useLogoAnimation';

defineProps<{ dark: boolean }>();
const { player, autoplay, showStillFrame, toggleDirection, handleCompleted } =
    useLogoAnimation();
</script>

<template>
    <button
        type="button"
        aria-label="Replay Stackrats icon animation"
        class="cursor-pointer"
        @click="toggleDirection"
    >
        <Vue3Lottie
            ref="player"
            :animation-data="dark ? StackratsIconDark : StackratsIconLight"
            :auto-play="autoplay"
            @on-animation-loaded="showStillFrame"
            no-margin
            :loop="1"
            @on-complete="handleCompleted"
        />
    </button>
</template>
