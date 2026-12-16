<script lang="ts" setup>
import StackratsIconDark from '../../../animations/json/stackrats-icon-dark.json';
import StackratsIconLight from '../../../animations/json/stackrats-icon-light.json';
import stillDark from '../../../images/logo-still/icon-dark.svg?url';
import stillLight from '../../../images/logo-still/icon-light.svg?url';
import { LottiePlayer, useLogoAnimation } from './useLogoAnimation';

defineProps<{ dark: boolean }>();
const {
    mounted,
    player,
    autoplay,
    showStillFrame,
    toggleDirection,
    handleCompleted,
} = useLogoAnimation();
</script>

<template>
    <button
        type="button"
        aria-label="Replay Stackrats icon animation"
        class="cursor-pointer"
        @click="toggleDirection"
    >
        <LottiePlayer
            v-if="mounted"
            ref="player"
            :animation-data="dark ? StackratsIconDark : StackratsIconLight"
            :auto-play="autoplay"
            @on-animation-loaded="showStillFrame"
            no-margin
            :loop="1"
            @on-complete="handleCompleted"
        />
        <template v-else>
            <img :src="stillLight" alt="" class="logo-still logo-still-light" />
            <img :src="stillDark" alt="" class="logo-still logo-still-dark" />
        </template>
    </button>
</template>
