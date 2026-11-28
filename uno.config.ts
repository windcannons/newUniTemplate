// uno.config.ts
import { defineConfig } from 'unocss'
import presetWeapp from 'unocss-preset-weapp'
import { transformerClass } from 'unocss-preset-weapp/transformer'

const colors = {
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

const rpxScale = (base: Record<string, unknown> = {}) =>
    new Proxy(base, {
        get: (target, key) =>
            typeof key === 'string' && /^-?\d+(?:\.\d+)?$/.test(key)
                ? `${key}rpx`
                : Reflect.get(target, key),
    })

// 需要“数字即 rpx”的长度类刻度，一处维护
const rpxThemeKeys = [
    'spacing',
    'fontSize',
    'borderRadius',
    'lineHeight',
    'letterSpacing',
    'textIndent',
    'wordSpacing',
] as const

export default defineConfig({
    presets: [
        presetWeapp({
            whRpx: true,
        }),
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
    ],
    rules: [
        // 底部安全区占位
        ['safe-bottom', { height: 'env(safe-area-inset-bottom)' }],
    ],
    transformers: [
        // 小程序类名转义处理
        transformerClass(),
    ],
    theme: {
        colors,
        borderColor: colors,
    },
    extendTheme(theme) {
        const scales = theme as Record<string, any>
        for (const key of rpxThemeKeys)
            scales[key] = rpxScale(scales[key] ?? {})
        return theme
    },
})
