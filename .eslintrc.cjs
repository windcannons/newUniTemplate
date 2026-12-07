/* eslint-env node */
module.exports = {
  root: true,
  env: {
    browser: true,
    node: true,
    es2022: true
  },
  parser: 'vue-eslint-parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    parser: '@typescript-eslint/parser'
  },
  extends: ['eslint:recommended', 'plugin:vue/vue3-essential'],
  globals: {
    uni: 'readonly',
    wx: 'readonly',
    getCurrentPages: 'readonly',
    UniApp: 'readonly'
  },
  rules: {
    // 模板使用 unplugin-auto-import 自动导入 Vue / uni-app / Pinia API
    'no-undef': 'off',
    'vue/multi-word-component-names': 'off',
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }]
  },
  ignorePatterns: [
    'node_modules',
    'dist',
    'coverage',
    'auto-import.d.ts',
    'components.d.ts',
    'src/components/z-paging',
    'src/components/z-paging-empty-view'
  ]
}
