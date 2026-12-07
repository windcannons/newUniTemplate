import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import AutoImport from 'unplugin-auto-import/vite'

export default defineConfig(async () => {
  const UnoCss = await import('unocss/vite').then((i) => i.default)
  return {
    plugins: [
      uni(),
      UnoCss(),
      AutoImport({
        imports: ['vue', 'uni-app', 'pinia'],
        dirs: ['./src/api', './src/utils'],
        dts: 'auto-import.d.ts'
      })
    ]
  }
})
