<script lang="ts" setup>
import StackratsTypeDark from '../../../animations/json/stackrats-type-dark.json';
import StackratsTypeLight from '../../../animations/json/stackrats-type-light.json';
import stillDark from '../../../images/logo-still/type-dark.svg?url';
import stillLight from '../../../images/logo-still/type-light.svg?url';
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
        aria-label="Replay Stackrats wordmark animation"
        class="cursor-pointer"
        @click="toggleDirection"
    >
        <LottiePlayer
            v-if="mounted"
            ref="player"
            :animation-data="dark ? StackratsTypeDark : StackratsTypeLight"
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
