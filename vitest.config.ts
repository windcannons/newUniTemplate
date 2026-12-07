import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    postcss: { plugins: [] }
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.spec.ts']
  }
})
