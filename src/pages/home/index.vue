<template>
  <PageLayout v-model:tab="active">
    <view
      v-show="active === 'home'"
      class="h-full"
      :class="panelClass('home')"
      :style="panelStyle('home')"
    >
      <HomePanel v-if="mounted.home" />
    </view>

    <view
      v-show="active === 'discover'"
      class="h-full"
      :class="panelClass('discover')"
      :style="panelStyle('discover')"
    >
      <DiscoverPanel v-if="mounted.discover" />
    </view>

    <view
      v-show="active === 'paging'"
      class="h-full"
      :class="panelClass('paging')"
      :style="panelStyle('paging')"
    >
      <PagingPanel v-if="mounted.paging" />
    </view>

    <view
      v-show="active === 'mine'"
      class="h-full"
      :class="panelClass('mine')"
      :style="panelStyle('mine')"
    >
      <MinePanel v-if="mounted.mine" />
    </view>
  </PageLayout>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import PageLayout from '@/components/PageLayout/index.vue'
import HomePanel from '@/components/panels/HomePanel.vue'
import DiscoverPanel from '@/components/panels/DiscoverPanel.vue'
import MinePanel from '@/components/panels/MinePanel.vue'
import PagingPanel from '@/components/panels/PagingPanel.vue'
import { useTabAnimation } from '@/hooks/useTabAnimation'

const active = ref('home')

// 面板首次进入时再挂载：既保留切换后的组件状态，又不拖慢首屏
const mounted = reactive<Record<string, boolean>>({ home: true })

const { panelClass, panelStyle } = useTabAnimation(active)

watch(
  active,
  (tab) => {
    mounted[tab] = true
  },
  { immediate: true },
)
</script>
