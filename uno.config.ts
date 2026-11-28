// uno.config.ts
import { defineConfig, presetIcons } from 'unocss'
import presetWeapp from 'unocss-preset-weapp'
import { extractorAttributify, transformerClass } from 'unocss-preset-weapp/transformer'
import transformerDirectives from '@unocss/transformer-directives'

const { presetWeappAttributify, transformerAttributify } = extractorAttributify()

const colors = {
    blue: 'rgba(22, 33, 255, 1)',
    red: '#e74c3c',
    sun: '#f1c40f',
    green: '#16a085',
    // 语义色：由 App.vue 中的 CSS 变量驱动，改主题色只需改变量
    primary: 'var(--app-primary)',
    'primary-dark': 'var(--app-primary-dark)',
    'primary-soft': 'var(--app-primary-soft)',
    page: 'var(--app-bg)',
    card: 'var(--app-card)',
    line: 'var(--app-border)',
    main: 'var(--app-text)',
    sub: 'var(--app-text-2)',
    weak: 'var(--app-text-3)',
    skeleton: 'var(--app-skeleton)',
}

// 列表错峰延迟：delay-0 ~ delay-270，按固定步长自动生成，避免手工维护 safelist
const STAGGER_STEP = 30
const STAGGER_COUNT = 10
const staggerSafelist = Array.from({length: STAGGER_COUNT}, (_, index) => `delay-${index * STAGGER_STEP}`)

// 1 个单位 = 1rpx：任意数字类名（p-24、mt-6、rounded-24、leading-34、tracking-6...）
// 都动态解析为 “n rpx”，不需要在 theme 里逐个列举 0~750 的数值
const numberToRpx = (extra: Record<string, string> = {}) =>
    new Proxy({ ...extra } as Record<string, string>, {
        get(target, key) {
            if (typeof key === 'string' && /^-?\d+(?:\.\d+)?$/.test(key))
                return `${key}rpx`
            return target[key]
        },
    })

// 关键帧通过 unocss preflights 注入，配合下方 animate-* 规则使用
const keyframesCss = `
@keyframes fade-up {
  from { opacity: 0; transform: translateY(20rpx); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes orb-float {
  from { transform: translate3d(0, 0, 0) scale(1); }
  to { transform: translate3d(-24rpx, 18rpx, 0) scale(1.08); }
}
@keyframes hero-sheen {
  0%, 60% { opacity: 0; transform: translateX(0) skewX(-18deg); }
  75% { opacity: 1; }
  100% { opacity: 0; transform: translateX(520rpx) skewX(-18deg); }
}
@keyframes nav-shine {
  0%, 55% { opacity: 0; transform: translateX(-240rpx) skewX(-20deg); }
  70% { opacity: 1; }
  100% { opacity: 0; transform: translateX(780rpx) skewX(-20deg); }
}
@keyframes icon-pop {
  0% { transform: scale(0.8); }
  60% { transform: scale(1.12); }
  100% { transform: scale(1); }
}
@keyframes pill-shine {
  0%, 62% { opacity: 0; transform: translateX(0) skewX(-20deg); }
  78% { opacity: 1; }
  100% { opacity: 0; transform: translateX(520rpx) skewX(-20deg); }
}
@keyframes pill-in {
  from { opacity: 0; transform: scale(0.86); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes logo-pulse {
  0% { opacity: 0.9; transform: scale(0.9); }
  70%, 100% { opacity: 0; transform: scale(1.25); }
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
@keyframes mask-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes sheet-up {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
@keyframes modal-in {
  from { opacity: 0; transform: translateY(-50%) scale(0.92); }
  to { opacity: 1; transform: translateY(-50%) scale(1); }
}
@keyframes page-rise {
  0% { opacity: 0; transform: translateY(160rpx) scale(0.98); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes page-paging-in {
  0% { opacity: 0; transform: translateX(56rpx); }
  100% { opacity: 1; transform: translateX(0); }
}
@keyframes tabbar-in {
  0% { opacity: 0; transform: translateY(100%); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes tab-icon-pop {
  0% { transform: scale(0.82); }
  60% { transform: scale(1.2); }
  100% { transform: scale(1.18); }
}
@keyframes list-item-in {
  0% { opacity: 0; transform: translateY(20rpx) scale(0.98); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes skeleton-flash {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
`

export default defineConfig({
    presets: [
        // https://github.com/MellowCo/unocss-preset-weapp
        presetWeapp({
            // w-1 => width: 1rpx，h-1 => height: 1rpx（1 个单位 = 1rpx）
            whRpx: true,
        }),
        // attributify autocomplete
        presetWeappAttributify(),
        presetIcons(),
    ],
    shortcuts: [
        {
            'border-base': 'border border-gray-500_10',
            'center': 'flex justify-center items-center',
            // 小标题前的金色竖条
            'section-bar': 'w-6 h-26 rounded-full bg-[linear-gradient(180deg,#f6c453,#d9812a)]',
            // hover-class 按压反馈（需放入 safelist，模板里只作为属性值出现）
            'press-92': 'scale-[0.92]',
            'press-95': 'scale-[0.95]',
            'press-97': 'scale-[0.97]',
            // 动态状态类：避免在小程序里使用带转义字符的类名
            'text-on': 'text-white',
            'text-off': 'text-[#8b96a6]',
            'tab-on': 'text-white font-semibold',
            'stat-gap': 'ml-16',
            'field-focus': 'border-[#16a085]',
            'checkbox-on': 'border-[#16a085] bg-[#16a085]',
            'checkbox-off': 'border-[#c3ccd9]',
            'tick-on': 'rotate-45 opacity-100',
            'tick-off': 'opacity-0',
            // 列表卡片按下反馈
            'list-item-hover': 'bg-[#f7fbf9] shadow-[0_2rpx_10rpx_rgba(17,58,47,0.08)] scale-[0.985]',
        },
    ],
    safelist: [
        'press-92',
        'press-95',
        'press-97',
        'text-on',
        'text-off',
        'tab-on',
        'stat-gap',
        'field-focus',
        'checkbox-on',
        'checkbox-off',
        'tick-on',
        'tick-off',
        'opacity-60',
        'list-item-hover',
        // 由 useTabAnimation 动态返回，需要在 safelist 中保留
        'animate-page-rise',
        'animate-page-paging',
        ...staggerSafelist,
    ],
    rules: [
        // 入场/装饰动画
        ['animate-fade-up', { animation: 'fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both' }],
        ['animate-orb', { animation: 'orb-float 7s ease-in-out infinite alternate' }],
        ['animate-orb-reverse', { animation: 'orb-float 9s ease-in-out infinite alternate-reverse' }],
        ['animate-hero-sheen', { animation: 'hero-sheen 5.5s ease-in-out infinite' }],
        ['animate-nav-shine', { animation: 'nav-shine 6s ease-in-out infinite' }],
        ['animate-icon-pop', { animation: 'icon-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)' }],
        ['animate-pill-shine', { animation: 'pill-shine 4.5s ease-in-out infinite' }],
        ['animate-pill-in', { animation: 'pill-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) both' }],
        ['animate-logo-pulse', { animation: 'logo-pulse 2.4s ease-out infinite' }],
        ['animate-spin-fast', { animation: 'spin 0.7s linear infinite' }],
        // 弹窗动画
        ['animate-mask-in', { animation: 'mask-in 0.24s ease-out both' }],
        ['animate-sheet-up', { animation: 'sheet-up 0.34s cubic-bezier(0.22, 1, 0.36, 1) both' }],
        ['animate-modal-in', { animation: 'modal-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both' }],
        // 导航页入场动画：从下往上淡入，统一一套 keyframes，切换 tab 时重新添加类名即可重播
        ['animate-page-rise', { animation: 'page-rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both' }],
        ['animate-page-paging', { animation: 'page-paging-in 0.52s cubic-bezier(0.22, 1, 0.36, 1) both' }],
        ['animate-tabbar-in', { animation: 'tabbar-in 0.46s cubic-bezier(0.22, 1, 0.36, 1) both' }],
        ['animate-tab-icon-pop', { animation: 'tab-icon-pop 0.36s cubic-bezier(0.34, 1.56, 0.64, 1) both' }],
        ['animate-list-item', { animation: 'list-item-in 0.28s cubic-bezier(0.22, 1, 0.36, 1) backwards' }],
        ['animate-skeleton', { animation: 'skeleton-flash 1.4s ease-in-out infinite' }],
        // 底部安全区占位
        ['safe-bottom', { height: 'env(safe-area-inset-bottom)' }],
        // 入场动画的错峰延迟
        [/^delay-(\d+)$/, ([, d]) => ({ 'animation-delay': `${d}ms` })],
    ],
    preflights: [
        {
            getCSS: () => keyframesCss,
        },
    ],
    transformers: [
        transformerDirectives({
            enforce: 'pre',
        }),

        // https://github.com/MellowCo/unocss-preset-weapp/tree/main/src/transformer/transformerAttributify
        transformerAttributify(),

        // https://github.com/MellowCo/unocss-preset-weapp/tree/main/src/transformer/transformerClass
        transformerClass(),
    ],
    theme: {
        colors,
        borderColor: colors,
    },
    // 统一配置：把与尺寸相关的主题刻度换成“数字即 rpx”的动态对象
    extendTheme(theme) {
        theme.spacing = numberToRpx({ px: '1px' })
        theme.fontSize = numberToRpx()
        theme.borderRadius = numberToRpx({ DEFAULT: '0', full: '9999px' })
        theme.lineHeight = numberToRpx({
            none: '1',
            tight: '1.25',
            snug: '1.375',
            normal: '1.5',
            relaxed: '1.625',
            loose: '2',
        })
        theme.letterSpacing = numberToRpx({
            tighter: '-0.05em',
            tight: '-0.025em',
            normal: '0em',
            wide: '0.025em',
            wider: '0.05em',
            widest: '0.1em',
        })
        return theme
    },
})
