<template>
  <view class="flex flex-col h-full" style="background-image: var(--app-grad-paging)">
    <view
      class="shrink-0 mx-20 mt-20 px-32 py-24 bg-[linear-gradient(135deg,#3b82f6,#1d4ed8)] rounded-24 shadow-[0_12rpx_32rpx_rgba(29,78,216,0.24)]"
    >
      <view class="text-32 font-600 text-white tracking-2">z-paging 能力演示</view>
      <view class="mt-8 text-22 text-[rgba(255,255,255,0.82)]">
        下拉刷新 · 上拉加载 · 空状态 · 虚拟列表 · 聊天模式
      </view>
    </view>

    <view class="shrink-0 flex flex-wrap gap-12 px-20 py-20">
      <view
        v-for="item in demoModes"
        :key="item.key"
        class="px-24 py-12 text-24 rounded-full border-1 transition-all duration-300"
        :class="
          mode === item.key
            ? 'font-600 border-[#1d4ed8] shadow-[0_8rpx_20rpx_rgba(29,78,216,0.35)]'
            : 'font-400 bg-card text-sub border-[#93c5fd]'
        "
        :style="mode === item.key ? 'background: #1d4ed8; color: #ffffff;' : ''"
        hover-class="opacity-60"
        @tap="switchMode(item.key)"
      >
        {{ item.label }}
      </view>
    </view>

    <view class="shrink-0 px-24 pb-12 text-20 text-sub">{{ currentDesc }}</view>

    <view class="flex-1 min-h-0">
      <z-paging
        v-if="isBasicGroupMode"
        ref="pagingBasic"
        v-model="dataList"
        :fixed="false"
        v-bind="modeProps"
        @query="queryBasic"
      >
        <view class="p-20">
          <view
            v-for="item in dataList"
            :key="item.id"
            class="p-24 mb-20 bg-card border-1 border-line rounded-20 shadow-[0_6rpx_20rpx_rgba(31,41,55,0.05)]"
          >
            <view class="flex items-center">
              <view
                class="flex shrink-0 items-center justify-center w-60 h-60 mr-20 text-24 font-600 text-white bg-[linear-gradient(135deg,#3b82f6,#1d4ed8)] rounded-18"
              >
                {{ item.id }}
              </view>
              <view class="flex-1 min-w-0">
                <view class="mb-8 text-30 font-600 text-main">{{ item.title }}</view>
                <view class="text-24 text-sub text-ellipsis whitespace-nowrap overflow-hidden">
                  {{ item.desc }}
                </view>
              </view>
              <view
                class="shrink-0 ml-16 px-14 py-6 text-20 text-[#1d4ed8] bg-[rgba(37,99,235,0.1)] rounded-full"
              >
                {{ item.createTime }}
              </view>
            </view>
          </view>
        </view>
      </z-paging>

      <z-paging
        v-if="mode === 'virtual'"
        ref="pagingVirtual"
        v-model="dataList"
        :fixed="false"
        v-bind="virtualProps"
        @query="queryVirtual"
      >
        <template #cell="{ item, index }">
          <view class="flex items-center h-140 px-24 bg-card border-b-1 border-line">
            <view
              class="flex shrink-0 items-center justify-center w-52 h-52 mr-20 text-22 font-600 text-white bg-[linear-gradient(135deg,#3b82f6,#1d4ed8)] rounded-16"
            >
              {{ index + 1 }}
            </view>
            <view class="flex-1 min-w-0">
              <view class="mb-6 text-28 text-main">{{ item.title }}</view>
              <view class="text-22 text-weak text-ellipsis whitespace-nowrap overflow-hidden">
                {{ item.desc }}
              </view>
            </view>
          </view>
        </template>
      </z-paging>

      <z-paging
        v-if="mode === 'chat'"
        ref="pagingChat"
        v-model="dataList"
        :fixed="false"
        v-bind="chatProps"
        @query="queryChat"
      >
        <view class="p-20">
          <view
            v-for="item in dataList"
            :key="item.id"
            class="flex items-start mb-20"
            style="transform: scaleY(-1)"
          >
            <view
              class="flex shrink-0 items-center justify-center w-60 h-60 mr-16 text-22 text-white bg-[linear-gradient(135deg,#3b82f6,#1d4ed8)] rounded-full"
            >
              {{ item.id }}
            </view>
            <view
              class="max-w-460 px-22 py-16 bg-card rounded-16 rounded-tl-4 shadow-[0_6rpx_20rpx_rgba(31,41,55,0.06)]"
            >
              <view class="text-26 text-main">{{ item.title }}</view>
              <view class="mt-6 text-20 text-weak">{{ item.createTime }}</view>
            </view>
          </view>
        </view>
      </z-paging>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import ZPaging from 'z-paging/components/z-paging/z-paging.vue'

type DemoMode = 'basic' | 'empty' | 'text' | 'virtual' | 'chat'

const demoModes: Array<{ key: DemoMode; label: string; desc: string }> = [
  { key: 'basic', label: '基础列表', desc: '下拉刷新 + 上拉加载，query 回调分页返回数据' },
  {
    key: 'empty',
    label: '空状态',
    desc: 'empty-view-text / show-empty-view-reload / empty-view-reload-text'
  },
  {
    key: 'text',
    label: '自定义文案',
    desc: 'loading-more-default-text / loading-more-no-more-text'
  },
  { key: 'virtual', label: '虚拟列表', desc: 'use-virtual-list + #cell 插槽 + fixed-cell-height' },
  { key: 'chat', label: '聊天模式', desc: 'use-chat-record-mode，新数据从顶部加载' }
]

const mode = ref<DemoMode>('basic')
const currentDesc = computed(() => demoModes.find((item) => item.key === mode.value)?.desc || '')
const isBasicGroupMode = computed(
  () => mode.value === 'basic' || mode.value === 'empty' || mode.value === 'text'
)

const pagingBasic = ref<ZPagingInstance>()
const pagingVirtual = ref<ZPagingInstance>()
const pagingChat = ref<ZPagingInstance>()
const dataList = ref<any[]>([])

const allList = Array.from({ length: 120 }, (_, index) => ({
  id: index + 1,
  title: `列表项 ${index + 1}`,
  desc: `这是第 ${index + 1} 条数据的描述信息，用于演示 z-paging 的分页加载能力。`,
  createTime: `2026-11-${String((index % 28) + 1).padStart(2, '0')}`
}))

const modeProps = computed(() => {
  const isText = mode.value === 'text'
  return {
    loadingMoreDefaultText: isText ? '上拉加载更多' : '点击加载更多',
    loadingMoreLoadingText: isText ? '正在加载中...' : '正在加载...',
    loadingMoreNoMoreText: isText ? '— 已经到底啦 —' : '没有更多了',
    refresherDefaultText: isText ? '下拉刷新试试' : '下拉刷新',
    emptyViewText: mode.value === 'empty' ? '暂时还没有内容' : '暂无内容',
    showEmptyViewReload: mode.value === 'empty',
    emptyViewReloadText: '重新加载'
  }
})

// 通过 v-bind 传递，确保属性名保持 camelCase（小程序端静态 kebab 属性可能无法绑定）
const virtualProps = { useVirtualList: true, fixedCellHeight: '140rpx' }
const chatProps = {
  useChatRecordMode: true,
  chatLoadingMoreDefaultAsLoading: false,
  loadingMoreDefaultText: '点击查看更早的消息'
}

const getPage = (pageNo: number, pageSize: number) => {
  if (mode.value === 'empty') return []
  const start = (pageNo - 1) * pageSize
  return allList.slice(start, start + pageSize)
}

const queryBasic = (pageNo: number, pageSize: number) => {
  pagingBasic.value?.complete(getPage(pageNo, pageSize))
}

const queryVirtual = (pageNo: number, pageSize: number) => {
  pagingVirtual.value?.complete(getPage(pageNo, pageSize))
}

const queryChat = (pageNo: number, pageSize: number) => {
  pagingChat.value?.complete(getPage(pageNo, pageSize))
}

const isBasicMode = (value: DemoMode) => value === 'basic' || value === 'empty' || value === 'text'

const switchMode = (key: DemoMode) => {
  if (key === mode.value) return
  const prev = mode.value
  dataList.value = []
  mode.value = key
  // 基础/空状态/自定义文案共用同一个 z-paging 实例，切换后主动 reload 立即拉取
  if (isBasicMode(prev) && isBasicMode(key)) {
    nextTick(() => pagingBasic.value?.reload())
  }
}
</script>
