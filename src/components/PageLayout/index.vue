<template>
  <view
    class="flex flex-col overflow-hidden bg-page text-main"
    :style="{ height: windowHeight + 'px' }"
  >
    <view class="shrink-0 w-full" :style="{ height: statusBarHeight + 'px' }" />
    <view class="relative flex-1 min-h-0 overflow-hidden">
      <view class="h-full">
        <slot />
      </view>
    </view>
    <view
      class="shrink-0 bg-card border-t-1 border-line shadow-[0_-6rpx_24rpx_rgba(17,58,47,0.06)] animate-tabbar-in"
    >
      <view class="flex items-center h-112 px-12">
        <view
          v-for="item in tabs"
          :key="item.key"
          class="flex flex-1 flex-col items-center justify-center h-full"
          hover-class="opacity-60"
          @tap="onSelect(item.key)"
        >
          <view
            class="flex items-center justify-center w-56 h-56 rounded-20 transition-all duration-300"
            :class="item.key === tab ? 'bg-primary-soft' : ''"
          >
            <view
              class="flex items-center justify-center"
              :class="{ 'animate-tab-icon-pop': item.key === tab }"
            >
              <uv-icon
                :name="item.key === tab ? item.iconActive : item.icon"
                :color="item.key === tab ? ACTIVE_COLOR : INACTIVE_COLOR"
                :size="24"
              />
            </view>
          </view>
          <text
            class="mt-4 text-20 transition-all duration-300"
            :class="item.key === tab ? 'text-primary font-600' : 'text-weak font-400'"
          >
            {{ item.label }}
          </text>
        </view>
      </view>
      <BaseSafeArea />
    </view>
  </view>
</template>

<script setup lang="ts">
import BaseSafeArea from '@/components/base/BaseSafeArea/index.vue'

interface NavTab {
  key: string
  label: string
  icon: string
  iconActive: string
}

const props = defineProps<{ tab: string }>()
const emit = defineEmits<{ (e: 'update:tab', value: string): void }>()

const tabs: NavTab[] = [
  { key: 'home', label: '首页', icon: 'home', iconActive: 'home-fill' },
  { key: 'discover', label: '发现', icon: 'grid', iconActive: 'grid-fill' },
  { key: 'paging', label: '分页', icon: 'list', iconActive: 'list-dot' },
  { key: 'mine', label: '我的', icon: 'account', iconActive: 'account-fill' },
]

const ACTIVE_COLOR = '#16a085'
const INACTIVE_COLOR = '#9aa3af'

const { statusBarHeight, windowHeight } = uni.getSystemInfoSync()

const onSelect = (key: string) => {
  if (key !== props.tab) emit('update:tab', key)
}
</script>

