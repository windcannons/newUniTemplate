<template>
  <view
    v-if="show"
    class="flex flex-col items-center justify-center"
    :class="fullscreen ? 'fixed inset-0 z-50 bg-[rgba(0,0,0,0.35)]' : 'py-40'"
  >
    <view v-if="fullscreen" class="flex flex-col items-center px-48 py-40 bg-card rounded-24 shadow-[0_12rpx_40rpx_rgba(0,0,0,0.12)]">
      <view class="w-48 h-48 border-4 border-line border-t-primary rounded-full animate-spin-fast" />
      <text v-if="text" class="mt-20 text-24 text-sub">{{ text }}</text>
    </view>
    <template v-else>
      <view class="w-48 h-48 border-4 border-line border-t-primary rounded-full animate-spin-fast" />
      <text v-if="text" class="mt-16 text-24 text-sub">{{ text }}</text>
    </template>
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    show?: boolean
    fullscreen?: boolean
    text?: string
  }>(),
  { show: true, fullscreen: false, text: '加载中...' },
)
</script>
