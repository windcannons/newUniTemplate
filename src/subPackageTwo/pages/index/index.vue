<template>
  <view class="flex flex-col h-screen bg-page">
    <BaseNavBar title="示例页面" show-back />
    <view class="flex-1 min-h-0">
      <BaseEmpty text="这是 subPackageTwo 的分包示例页面" action-text="返回首页" @action="goHome" />
    </view>
  </view>
</template>

<script setup lang="ts">
import BaseEmpty from '@/components/base/BaseEmpty/index.vue'
import BaseNavBar from '@/components/base/BaseNavBar/index.vue'

const goHome = () => uni.reLaunch({ url: '/pages/home/index' })
</script>
