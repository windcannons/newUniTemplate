<template>
  <view class="p-24">
    <view v-for="index in rows" :key="index" class="mb-28 animate-skeleton">
      <view
        class="h-28 mb-14 rounded-8 bg-skeleton"
        :style="{ width: index === 1 ? '64%' : '86%' }"
      />
      <view class="h-22 rounded-8 bg-skeleton" :style="{ width: index === rows ? '52%' : '100%' }" />
    </view>
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    rows?: number
  }>(),
  { rows: 3 },
)
</script>
