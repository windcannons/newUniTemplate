<template>
  <view class="flex flex-col items-center justify-center px-40 py-80">
    <text class="text-26 text-sub text-center">{{ text }}</text>
    <view
      v-if="actionText"
      class="mt-28 px-36 py-14 rounded-full bg-primary"
      hover-class="press-95"
      @tap="emit('action')"
    >
      <text class="text-24 text-white">{{ actionText }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    text?: string
    actionText?: string
  }>(),
  { text: '暂无数据', actionText: '' }
)

const emit = defineEmits<{ (e: 'action'): void }>()
</script>
