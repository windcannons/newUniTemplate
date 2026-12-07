/// <reference types="vite/client" />
/// <reference path="../node_modules/z-paging/types/index.d.ts" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TEST_URL: string
  readonly VITE_API_LOCAL_URL: string
}

declare module '*.vue' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
