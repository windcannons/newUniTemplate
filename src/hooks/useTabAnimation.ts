import type { Ref } from 'vue'

const TAB_DURATION: Record<string, number> = {
  home: 600,
  discover: 600,
  mine: 600,
  paging: 520,
}
const DEFAULT_DURATION = 600
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

/**
 * 导航页入场动画：统一使用 page-rise（分页页 page-paging-in）
 * 切换 tab 时类名被移除再添加，动画会重新播放
 */
export function useTabAnimation(active: Ref<string>) {
  const panelClass = (tab: string) => {
    if (tab !== active.value) return ''
    return tab === 'paging' ? 'animate-page-paging' : 'animate-page-rise'
  }

  const panelStyle = (tab: string) =>
    `animation-duration: ${TAB_DURATION[tab] ?? DEFAULT_DURATION}ms; animation-timing-function: ${EASING};`

  return { panelClass, panelStyle }
}
