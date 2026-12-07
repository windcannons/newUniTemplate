# uni-app-template

基于 uni-app + Vue 3 的微信小程序 / H5 通用模板：内置自定义导航、UnoCSS 原子化样式、请求与登录态封装、分包示例与 z-paging，可直接作为新项目起点。

## 技术栈

- uni-app（Vue 3）+ Vue `3.4.21` + Pinia 2
- Vite `5.4.11` + UnoCSS `0.61`（`unocss-preset-weapp`）
- uni-ajax `2.5` + z-paging `2.8.8`（npm 依赖）

## 主要特性

- 四 Tab 单页切换 + 自定义底部导航（安全区、选中态、入场动画）
- UnoCSS：数字即 rpx（`px-2` → `2rpx`），语义色统一走 CSS 变量
- 自动导入 Vue / uni-app / Pinia API，以及 `src/api`、`src/utils` 的命名导出
- 本地 SVG 导航图标；内置 NavBar / Empty / Loading / Skeleton / SafeArea 基础组件
- uni-ajax 统一封装：Bearer token、401 刷新重试、请求去重、loading、错误上报
- 分包模板、登录守卫、小程序版本更新与隐私授权

## 目录

- [主要特性](#主要特性)
- [快速开始](#快速开始)
- [从模板初始化](#从模板初始化)
- [目录结构与分包](#目录结构与分包)
- [工程约定](#工程约定)
- [内置能力](#内置能力)
- [组件](#组件)
- [z-paging 分页演示](#z-paging-分页演示)
- [常见问题](#常见问题)

## 快速开始

> 需要 Node.js 20+ 与 pnpm 10+。

### 1. 安装 pnpm

```sh
npm install -g pnpm
```

### 2. 配置 npm 镜像（可选）

```sh
pnpm config set registry https://registry.npmmirror.com/
```

### 3. 安装依赖

```sh
pnpm install
```

### 4. 本地启动

```sh
# H5
pnpm dev:h5

# 微信小程序（用微信开发者工具打开 dist/dev/mp-weixin）
pnpm dev:mp-weixin
```

### 5. 构建部署

```sh
# H5
pnpm build:h5

# 微信小程序（导入 dist/build/mp-weixin）
pnpm build:mp-weixin
```

代码检查、格式化与类型检查：

```sh
pnpm lint
pnpm lint:fix
pnpm format
pnpm type-check
```

## 从模板初始化

从模板创建新项目时，按顺序替换以下内容：

1. **AppID**：`src/manifest.json` 的 `mp-weixin.appid` 填入自己的小程序 AppID
2. **项目名**：`package.json.name`、`src/manifest.json.name`、`README.md` 标题
3. **接口域名**：复制 `.env.example` 为 `.env`，修改 `VITE_API_BASE_URL / VITE_API_TEST_URL / VITE_API_LOCAL_URL`（`src/config` 会按平台与微信运行版本自动选择，`src/api/request.ts` 直接使用 `BASE_URL`）
4. **权限**：`src/manifest.json` 的 Android 权限、`requiredPrivateInfos`、定位声明默认已清空，按实际能力补充
5. **演示页**：确认不需要后删除 `src/components/panels/PagingPanel.vue` 与首页「分页」tab
6. **预下载**：`src/pages.json` 的 `preloadRule` 默认已注释，有分包入口后再开启
7. **登录/用户**：替换 `src/subPackageOne/pages/login`，按后端实际接口调整 token 刷新地址（`src/api/request.ts` 中 `/auth/refresh`）
8. **主题色**：按品牌色修改 `src/App.vue` 中的 `--app-*` CSS 变量

## 目录结构与分包

### 目录说明

```text
src/
├── pages/home/index.vue          # 主包唯一页面：自定义导航 + 四个 tab 单页切换
├── components/
│   ├── PageLayout/               # 底部导航（安全区、选中态、主题、入场动画）
│   ├── panels/                   # HomePanel / DiscoverPanel / MinePanel + PagingPanel（z-paging 演示）
│   └── base/                     # 基础组件：NavBar / Empty / Loading / Skeleton / SafeArea
├── static/icons/                 # 本地导航与返回 SVG 图标
├── hooks/
│   └── useTabAnimation.ts        # 导航页入场动画（类名 + 时长参数）
├── styles/
│   └── animation.css             # 全部 @keyframes 与 animate-* 动画类
├── utils/
│   ├── auth.ts                   # token 存取、登录跳转、requireLogin 守卫
│   ├── errors.ts                 # 全局错误捕获与上报
│   ├── update.ts                 # 小程序版本更新提示
│   └── privacy.ts                # 隐私协议检查
├── sitemap.json                  # 小程序 sitemap，编译时复制到包根目录
├── subPackageOne/                # 分包一
│   └── pages/login/index.vue     # 登录页（占位）
└── subPackageTwo/                # 分包二
    └── pages/index/index.vue     # 分包示例页（BaseNavBar + BaseEmpty）
```

### pages.json 分包配置

```json
{
  "pages": [{ "path": "pages/home/index", "style": { "navigationStyle": "custom" } }],
  "subPackages": [
    {
      "root": "subPackageOne",
      "pages": [{ "path": "pages/login/index" }]
    },
    {
      "root": "subPackageTwo",
      "pages": [{ "path": "pages/index/index" }]
    }
  ],
  "globalStyle": {
    "navigationBarTitleText": "移动端模板",
    "navigationBarTextStyle": "black"
  }
}
```

- 首页使用 `navigationStyle: custom`，导航栏由 `components/PageLayout` 自绘；`subPackageTwo` 同样使用自定义导航，由 `BaseNavBar` 提供返回按钮
- 跳转路径为 `/分包root/页面path`，例如 `/subPackageOne/pages/login/index`
- `preloadRule` 默认已注释，模板不预下载任何分包；有入口后按示例开启
- **主包页面/组件不能引用分包内组件**（会报 `Component is not found`），主包公共组件放在 `src/components`，第三方组件优先使用 npm 依赖
- 分包可以引用主包资源；新增分包只需「建目录 → 在 subPackages 注册 → 按路径跳转」

## 工程约定

### 样式与动画

- 尺寸单位直接对应 rpx：`w-1` 即 `width: 1rpx`，`w-100` / `w100` 即 `100rpx`，`px-2` 即 `padding: 0 2rpx`
- 数字字号映射：`text-34` 即 `font-size: 34rpx`
- 颜色统一走 CSS 变量，定义在 `src/App.vue` 的 `page` 选择器（`--app-*`）
- UnoCSS 语义色：`bg-page`、`bg-card`、`border-line`、`text-main`、`text-sub`、`text-weak`、`bg-primary`、`bg-primary-soft` 等
- 页面渐变也由变量提供：`--app-grad-home / discover / mine / paging`
- 新增颜色：在 `src/App.vue` 增加变量，并在 `uno.config.ts` 的 `colors` 注册语义名
- 动画统一在 `src/styles/animation.css` 维护（`@keyframes` + `animate-*` 普通 CSS 类），由 `src/main.ts` 引入；`uno.config.ts` 不再声明动画
- 入场动画统一为一套 `page-rise` keyframes，由 `useTabAnimation` 输出类名与时长：

```ts
const { panelClass, panelStyle } = useTabAnimation(active)
// 模板：:class="panelClass('home')" :style="panelStyle('home')"
```

- 可用动画类：`animate-page-rise`、`animate-page-paging`、`animate-tabbar-in`、`animate-tab-icon-pop`、`animate-list-item`、`animate-skeleton`、`animate-spin-fast` 等
- 需要在模板里动态拼接的类名（`press-*`、`text-on/off`、`opacity-60` 等）放入 `uno.config.ts` 的 `safelist`
- `uni.scss` 只承载 uni 内置变量，页面样式统一使用 UnoCSS 原子类，不写 `<style>`

### 自动导入与组件解析

配置见 `vite.config.ts`：

```ts
AutoImport({
  imports: ['vue', 'uni-app', 'pinia'],
  dirs: ['./src/api', './src/utils'],
  dts: 'auto-import.d.ts'
})
```

- `ref / computed / watch / nextTick / onLoad / onShow` 等无需 import
- `src/api`、`src/utils` 下的**命名导出**自动导入，可直接使用 `getAddress`、`useToast` 等
- `src/api/request.ts` 的默认导出 `requests` 不会被自动导入，需显式 `import requests from '@/api/request'`
- 自定义组件仍需显式 import，如 `PageLayout`、`PagingPanel`；z-paging 从 npm 包路径导入
- 根目录的 `auto-import.d.ts` 由插件自动生成，已被 `.gitignore` 忽略，请勿手改；首次运行 `pnpm dev:*` 或构建后生成

### 类型约定

```ts
import type { AxiosConfig, IResponse, AxiosMethod, AxiosResponseType } from '@/typings/axios'
```

- `AxiosConfig`：请求参数结构（`url` / `method` / `params` / `data` / `header` / `responseType`）
- `IResponse<T>`：业务响应结构（`code` + `data`）
- 类型检查命令：`pnpm type-check`（`tsconfig.json` 继承 `@vue/tsconfig`）

### 多端脚本与构建配置

- 除 H5、微信小程序外，还内置多端脚本：`dev/build:mp-alipay`、`mp-baidu`、`mp-jd`、`mp-kuaishou`、`mp-lark`、`mp-qq`、`mp-toutiao`、`mp-xhs`、`quickapp-webview` 等
- `postcss.config.ts`：仅启用 `autoprefixer`
- `manifest.json`：
  - `mp-weixin.appid` 为空，运行前需填写自己的 AppID
  - `setting.urlCheck: false`（开发期关闭合法域名校验）、`lazyCodeLoading: requiredComponents`、`optimization.subPackages: true`
  - Android 权限、`requiredPrivateInfos` 与定位声明默认已清空，按实际能力补充

## 内置能力

### 环境配置 `.env` + `src/config/index.ts`

接口地址统一放在根目录 `.env`，由 `src/config` 按平台与微信运行版本自动选择：

```ts
import { BASE_URL, LOCAL_URL } from '@/config'
```

- `BASE_URL`：小程序正式版、H5 生产构建使用 `VITE_API_BASE_URL`；开发版 / 体验版 / H5 开发使用 `VITE_API_TEST_URL`
- `LOCAL_URL`：本地联调备用地址（`VITE_API_LOCAL_URL`，默认 `http://localhost:8888`），不会自动参与请求；需要本地联调时把 `VITE_API_TEST_URL` 临时指向它即可
- 新增环境变量需以 `VITE_` 开头，类型声明见 `src/env.d.ts`

### 网络请求 `src/api/request.ts`

基于 `uni-ajax` 封装，`baseURL` 直接使用 `BASE_URL`（微信 release → 正式地址，develop / trial → 测试地址；H5 生产构建 → 正式地址），请求头自动携带 `Bearer token`，统一处理登录过期、业务错误码、HTTP 状态码、loading 与重复请求。

```ts
import requests from '@/api/request'

// 泛型返回：res.data 的类型为 Address[]
const res = await requests.get<Address[]>('/recipient-address/query', { pageNo: 1, pageSize: 10 })

// 显示全局 loading（字符串可自定义文案）
await requests.post('/user/login', { username: 'admin' }, { loading: '登录中...' })

// 关闭去重（默认 GET 自动去重）、关闭错误 Toast
await requests.get('/user/info', {}, { dedupe: false, silent: true })
```

- `token` 与 `refresh_token` 从本地存储读取；写入使用 `useSetStorageSync` 或 `userStore.setAuth`
- 业务码或 HTTP 状态码 `401 / 403`：自动调用 `POST /auth/refresh` 刷新 token，成功后**自动重试原请求一次**；并发 401 只触发一次刷新
- 刷新失败或没有 `refresh_token`：清除登录态并跳转登录页（`LOGIN_PAGE`）
- 其他非 200 业务码、HTTP 4xx / 5xx、网络异常、超时：统一 Toast + 上报 `reportError`；`silent: true` 可关闭 Toast
- 相同 GET 请求在飞行中会复用同一个 Promise（去重），请求结束自动清理
- `loading` 使用计数管理，并发请求不会互相提前关闭 loading
- 刷新接口路径 `/auth/refresh` 为模板约定，按后端实际接口调整

### 接口定义示例 `src/api/list/index.ts`

```ts
import { getAddress } from '@/api/list'

// 收货地址列表
const res = await getAddress()
```

### 用户状态与登录守卫 `src/store/modules/user/index.ts`

Pinia 已在 `main.ts` 中全局注册；登录态、用户信息自动持久化到本地存储。

```ts
import { useUserStore } from '@/store/modules/user'
import { requireLogin } from '@/utils/auth'

const userStore = useUserStore()

userStore.sync() // 从本地存储同步（App onShow 已自动调用）
userStore.setAuth({ token: 'xxx', refreshToken: 'yyy' })
userStore.setUserInfo({ id: 1, name: '张三' })
userStore.clearAuth() // 清除登录态与用户信息

onShow(() => {
  if (!requireLogin()) return // 未登录自动跳转登录页并返回 false
  // 已登录逻辑
})
```

- `token / refresh_token / user_info` 分别持久化在本地存储，key 见 `src/utils/auth.ts`
- `requireLogin()`：页面级守卫；`redirectToLogin()`：主动跳转；`LOGIN_PAGE`：登录页路径常量
- 请求层刷新 token 后会写入本地存储，回到前台时 `App onShow` 会同步到 store

### 全局错误处理、更新与隐私

`src/App.vue` 的 `onLaunch` 已统一初始化：

```ts
setupErrorHandler() // uni.onError + uni.onUnhandledRejection → reportError
setupUpdateManager() // 微信小程序新版本下载完成提示重启
setupPrivacyCheck() // onNeedPrivacyAuthorization 最小确认弹窗
```

- `reportError` 会 `console.error` 并通过 `uni.$emit('app:error', payload)` 抛出，可在此接入监控平台：

```ts
uni.$on('app:error', (payload) => {
  // 上报到日志平台
})
```

- 更新与隐私逻辑通过 `// #ifdef MP-WEIXIN` 条件编译，仅小程序端生效
- 隐私弹窗为模板最小实现，正式项目建议替换为自定义弹窗 + `<button open-type="agreePrivacyAuthorization">`

### 工具函数 `src/utils/tools.ts`

```ts
import {
  useCallPhone,
  useCopyContent,
  useToast,
  useModal,
  useLoading,
  useCloseLoading,
  useSetStorageSync,
  useGetStorageSync,
  useRemoveStorageSync,
  useClearStorageSync,
  useNavigateTo,
  useRedirectTo,
  useReLaunch,
  useParseNavigateQuery,
  useGenerateUUID,
  usePullUpPayment
} from '@/utils/tools'
```

- 拨打电话：`useCallPhone('10086')`
- 复制文本：`useCopyContent('https://uniapp.dcloud.net.cn')`
- Toast：`useToast({ message: '操作成功' })`
- Modal：

```ts
useModal({ title: '提示', message: '是否继续？', showCancel: true }, (confirm: boolean) => {
  if (confirm) {
    // 点击确定
  }
})
```

- Loading：`useLoading('加载中...')`，请求结束后调用 `useCloseLoading()`
- 本地存储：`useSetStorageSync(key, data)` / `useGetStorageSync(key)` / `useRemoveStorageSync(key)` / `useClearStorageSync()`
- 路由跳转：

```ts
useNavigateTo('/subPackageOne/pages/login/index')
useRedirectTo('/subPackageOne/pages/login/index')
useReLaunch('/pages/home/index')
```

- 解析路由参数（在 `onLoad` 中使用）：

```ts
onLoad((options) => {
  const params = useParseNavigateQuery(options)
})
```

- 生成 UUID：`const id = useGenerateUUID()`
- 平台判断：`useGetSystemInfoSyncPlatform()`、`useWChartMiniProgramsPlatform()`（内部用于区分 H5 / 小程序及微信环境）
- 切换 tabBar：`useSwitchTab('/pages/xxx/index')`，需要项目配置原生 tabBar；当前项目为自定义导航、未配置 tabBar，此方法实际不可用
- 拉起支付（微信 / 支付宝通用）：

```ts
usePullUpPayment({
  trade_no: '支付宝订单号',
  timeStamp: '微信时间戳',
  nonceStr: '随机字符串',
  package: 'prepay_id=xxx',
  signType: 'RSA',
  paySign: '签名'
})
```

## 组件

### 本地 SVG 图标

底部导航与返回按钮使用 `src/static/icons` 中的本地 SVG，不依赖外部 UI 组件库。新增图标后放入该目录，并通过 `/static/icons/图标名.svg` 引用。

### 基础组件 `src/components/base`

| 组件           | 用途                         | 常用属性                                         |
| -------------- | ---------------------------- | ------------------------------------------------ |
| `BaseNavBar`   | 自定义导航栏（含状态栏占位） | `title`、`show-back`、`auto-back`、`#right` 插槽 |
| `BaseEmpty`    | 空状态                       | `text`、`action-text`，`@action`                 |
| `BaseLoading`  | 加载中                       | `show`、`fullscreen`、`text`                     |
| `BaseSkeleton` | 骨架屏                       | `rows`                                           |
| `BaseSafeArea` | 底部安全区占位               | 无                                               |

```vue
<BaseNavBar title="页面标题" show-back />
<BaseEmpty text="暂无数据" action-text="重新加载" @action="reload" />
<BaseLoading :show="loading" fullscreen text="提交中..." />
<BaseSkeleton :rows="4" />
<BaseSafeArea />
```

## z-paging 分页演示

z-paging 使用 npm 依赖，不再在仓库中维护组件源码：

```ts
import ZPaging from 'z-paging/components/z-paging/z-paging.vue'
```

`components/panels/PagingPanel.vue` 通过切换标签演示 5 种能力：

| 模式       | 关键配置                                                                                                        |
| ---------- | --------------------------------------------------------------------------------------------------------------- |
| 基础列表   | `@query` 回调 + `paging.complete(list)` 分页返回                                                                |
| 空状态     | `empty-view-text`、`:show-empty-view-reload="true"`、`empty-view-reload-text`（插画使用 z-paging 内置默认图）   |
| 自定义文案 | `loading-more-default-text`、`loading-more-loading-text`、`loading-more-no-more-text`、`refresher-default-text` |
| 虚拟列表   | `use-virtual-list` + `#cell` 插槽 + `fixed-cell-height="140rpx"`                                                |
| 聊天模式   | `use-chat-record-mode`，向上加载历史数据，cell 需 `transform: scaleY(-1)` 转正                                  |

- 虚拟列表必须使用 `#cell` 插槽渲染，默认插槽的 `v-for` 列表要在该模式下隐藏，否则会出现重复列表
- `fixed-cell-height` 传数字会被当作 px，需传 `'140rpx'` 这类带单位字符串
- 虚拟列表、聊天模式使用独立的 `v-if` 实例，基础 / 空状态 / 自定义文案共用一个实例；切换时先清空 `dataList`，组内切换调用 `reload()`，组间切换由新实例自动查询
- 小程序端不要依赖 `:key` 强制重建组件，用 `v-if` 控制实例更可靠
- `use-virtual-list`、`use-chat-record-mode`、`fixed-cell-height` 等多词属性通过 `v-bind` 传 camelCase 对象（如 `{ useVirtualList: true }`），避免静态 kebab 属性绑定不到 props
- 聊天模式默认把顶部加载更多渲染为 loading（`chatLoadingMoreDefaultAsLoading` 默认 `true`），列表未滚动触发加载时会一直转圈；演示中设为 `false`，改为显示「点击查看更早的消息」
- 空状态使用 z-paging 内置插画，也可通过 `empty-view-img` 传入 `src/static` 中的自定义图片

## 常见问题

- **主包引用分包组件报 `Component is not found`**：主包页面只能引用主包组件，公共组件请放在 `src/components`。
- **接口返回 401 却没跳登录**：业务码与 HTTP 状态码均已处理；若后端使用自定义鉴权头或网关返回其他状态码，需在 `src/api/request.ts` 的响应拦截器中补充判断。
- **编辑器里 `animate-*` 被标黄**：动画已改为 `src/styles/animation.css` 中的普通 CSS 类，UnoCSS 插件不再识别属正常现象，不影响运行。
- **`fixed-cell-height` 不生效**：必须传带单位的字符串（如 `'140rpx'`），传数字会被当作 px。
