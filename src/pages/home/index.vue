<template>
  <PageLayout v-model:tab="active">
    <view
      v-show="active === 'home'"
      class="h-full flex items-center justify-center bg-[linear-gradient(160deg,#e7fbf4,#cdf3e8,#f6fffc)]"
      :class="active === 'home' ? 'animate-page-home' : ''"
    >
      <text class="text-32 text-[#333333] tracking-2">首页</text>
    </view>
    <view
      v-show="active === 'discover'"
      class="h-full flex items-center justify-center bg-[linear-gradient(160deg,#edf3ff,#dbe6ff,#f8fbff)]"
      :class="active === 'discover' ? 'animate-page-discover' : ''"
    >
      <text class="text-32 text-[#333333] tracking-2">发现</text>
    </view>
    <view
      v-show="active === 'paging'"
      class="h-full"
      :class="active === 'paging' ? 'animate-page-paging' : ''"
    >
      <PagingPanel />
    </view>
    <view
      v-show="active === 'mine'"
      class="h-full flex items-center justify-center bg-[linear-gradient(160deg,#fff6e9,#ffe7cf,#fffbf5)]"
      :class="active === 'mine' ? 'animate-page-mine' : ''"
    >
      <text class="text-32 text-[#333333] tracking-2">我的</text>
    </view>
  </PageLayout>
</template>

<script setup lang="ts">
import PageLayout from '@/components/PageLayout/index.vue'
import PagingPanel from '@/components/panels/PagingPanel.vue'

const active = ref('home')
</script>
