<template>
  <view class="shrink-0 bg-card" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="relative flex items-center h-88 px-24">
      <view
        v-if="showBack"
        class="flex items-center justify-center w-64 h-64 rounded-full"
        hover-class="opacity-60"
        @tap="onBack"
      >
        <image class="w-40 h-40" src="/static/icons/arrow-left.svg" mode="aspectFit" />
      </view>
      <text class="absolute left-0 right-0 text-center text-32 font-600 text-main">{{
        title
      }}</text>
      <view class="flex-1" />
      <slot name="right" />
    </view>
  </view>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title?: string
    showBack?: boolean
    // 为 false 时不自动返回，交由父级监听 back 事件处理
    autoBack?: boolean
  }>(),
  { title: '', showBack: false, autoBack: true }
)

const emit = defineEmits<{ (e: 'back'): void }>()

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

const onBack = () => {
  emit('back')
  if (!props.autoBack) return
  if (getCurrentPages().length > 1) {
    uni.navigateBack()
  } else {
    uni.reLaunch({ url: '/pages/home/index' })
  }
}
</script>
