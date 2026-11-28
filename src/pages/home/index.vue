<template>
  <PageLayout v-model:tab="active">
    <view
      v-show="active === 'home'"
      class="h-full"
      :class="panelClass('home')"
      :style="panelStyle('home')"
    >
      <HomePanel />
    </view>

    <view
      v-show="active === 'discover'"
      class="h-full"
      :class="panelClass('discover')"
      :style="panelStyle('discover')"
    >
      <DiscoverPanel />
    </view>

    <view
      v-show="active === 'paging'"
      class="h-full"
      :class="panelClass('paging')"
      :style="panelStyle('paging')"
    >
      <PagingPanel v-if="pagingMounted" />
    </view>

    <view
      v-show="active === 'mine'"
      class="h-full"
      :class="panelClass('mine')"
      :style="panelStyle('mine')"
    >
      <MinePanel />
    </view>
  </PageLayout>
</template>

<script setup lang="ts">
import PageLayout from '@/components/PageLayout/index.vue'
import HomePanel from '@/components/panels/HomePanel.vue'
import DiscoverPanel from '@/components/panels/DiscoverPanel.vue'
import MinePanel from '@/components/panels/MinePanel.vue'
import PagingPanel from '@/components/panels/PagingPanel.vue'
import { useTabAnimation } from '@/hooks/useTabAnimation'

const active = ref('home')
const pagingMounted = ref(false)

const { panelClass, panelStyle } = useTabAnimation(active)

// 分页演示首次进入时再挂载，减少首屏开销
watch(
  active,
  (tab) => {
    if (tab === 'paging') pagingMounted.value = true
  },
  { immediate: true },
)
</script>
