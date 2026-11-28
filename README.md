# uni-wheat-shop-weapp

- 技术架构：uniapp + vue 3.4.21 + pinia 2 + vite 5.4.11 + unocss 0.61 + uv-ui 1.1.20 + uni-ajax 2.5

### 样式约定
使用 unocss（unocss-preset-weapp），尺寸单位直接对应 rpx：`w-1` 即 `width: 1rpx`，`w-100` / `w100` 即 `width: 100rpx`。

### 使用pnpm
```sh
npm install -g pnpm
```
### 设置淘宝镜像
```sh
pnpm config set registry https://registry.npmmirror.com/
```
### 安装依赖
```sh
pnpm install
```

### 启动项目
H5启动命令
```sh
pnpm dev:h5
```
微信小程序启动命令
```sh
pnpm dev:mp-weixin
```

### 打包部署
 H5打包命令
```sh
pnpm build:h5
```
微信小程序打包命令
```sh
pnpm build:mp-weixin
```

## 目录结构与分包

### 目录说明
```text
src/
├── pages/home/index.vue          # 主包唯一页面：自定义导航 + 四个 tab 单页切换
├── components/
│   ├── PageLayout/               # 底部导航（安全区、选中态、入场动画）
│   ├── panels/PagingPanel.vue    # z-paging 能力演示（基础 / 空状态 / 文案 / 虚拟 / 聊天）
│   └── z-paging/                 # z-paging 源码（公共组件必须放主包）
├── subPackageOne/                # 分包一
│   ├── pages/login/index.vue     # 登录页（占位）
│   ├── pages/test/index.vue      # z-paging 示例页（占位，未接入入口）
│   └── components/BottomButton/  # 底部按钮（未使用）
└── subPackageTwo/                # 分包二
    ├── pages/index/index.vue     # 分包占位页
    └── components/               # BottomButton、z-paging 重复副本（未使用，可删除）
```

### pages.json 分包配置
```json
{
  "pages": [
    { "path": "pages/home/index", "style": { "navigationStyle": "custom" } }
  ],
  "subPackages": [
    {
      "root": "subPackageOne",
      "pages": [
        { "path": "pages/login/index" },
        { "path": "pages/test/index" }
      ]
    },
    {
      "root": "subPackageTwo",
      "pages": [{ "path": "pages/index/index" }]
    }
  ],
  "preloadRule": {
    "pages/home/index": { "network": "wifi", "packages": ["subPackageOne", "subPackageTwo"] }
  }
}
```

- 首页使用 `navigationStyle: custom`，导航栏由 `components/PageLayout` 自绘
- 跳转路径为 `/分包root/页面path`，例如 `/subPackageOne/pages/login/index`
- `preloadRule` 会在 WiFi 下预下载两个分包；目前分包页面暂无入口，可按需删除
- **主包页面/组件不能引用分包内组件**（会报 `Component is not found`），公共组件（如 z-paging）必须放在主包 `src/components`
- 分包可以引用主包资源；新增分包只需「建目录 → 在 subPackages 注册 → 按路径跳转」

## 自动导入与组件解析

配置见 `vite.config.ts`：

```ts
Components({ resolvers: [UvResolver()], dts: 'components.d.ts' })   // uv-ui 组件自动解析
AutoImport({
  imports: ['vue', 'uni-app', 'pinia'],
  dirs: ['./src/api', './src/utils'],
  dts: 'auto-import.d.ts',
})
```

- `ref / computed / watch / nextTick / onLoad / onShow` 等无需 import
- `src/api`、`src/utils` 下的导出自动导入，可直接使用 `requests`、`getAddress`、`useToast`、`useUserStore` 等
- `uv-` 前缀组件（如 `<uv-icon>`、`<uv-button>`）由 `UvResolver` 按需解析，无需注册
- 自定义组件仍需显式 import，如 `PageLayout`、`PagingPanel`、`z-paging`
- 根目录的 `components.d.ts`、`auto-import.d.ts` 为自动生成，不要手改

## UI 组件库 uv-ui

- 依赖：`@climblee/uv-ui ^1.1.20`，通过 `UvResolver` 自动按需引入
- 可直接在模板中使用 `uv-` 前缀组件：

```html
<uv-icon name="home" :size="24" color="#16a085" />
<uv-button type="primary" text="提交" />
```

- 主题变量在 `src/uni.scss` 中通过 `@import '@climblee/uv-ui/theme.scss'` 引入，可覆盖 `$uv-*` 变量
- 当前项目仅使用 `uv-icon`（底部导航）；`uv-button` 只出现在未引用的 `BottomButton` 组件中

## 样式与动画（uno.config.ts）

- 尺寸单位直接对应 rpx：`w-100` / `w100` 即 `100rpx`
- 数字字号映射：`text-34` 即 `font-size: 34rpx`
- 自定义 keyframes：
  - `page-rise-home` / `page-rise-discover` / `page-rise-mine`：首页、发现、我的从下往上淡入
  - `page-paging-in`：分页页右滑淡入
  - `tabbar-in` / `tab-icon-pop`：导航栏入场、选中图标回弹
  - `list-item-in`：列表项依次入场
- 对应工具类：`animate-page-home / discover / mine / paging`、`animate-tabbar-in`、`animate-tab-icon-pop`、`animate-list-item`
- 自定义类：`list-item-hover`、`safe-bottom`、`delay-0 ~ delay-270`
- 动态拼接的类名（如 `delay-0~270`、`opacity-60`）已加入 `safelist`；新增动态类名时记得同步补充，否则小程序端不会生成样式
- `uni.scss` 只承载 uv-ui 主题与 uni 内置变量，页面样式统一使用 UnoCSS 原子类，不写 `<style>`

## 类型约定（typings/axios）

```ts
import type { AxiosConfig, IResponse, AxiosMethod, AxiosResponseType } from '@/typings/axios'
```

- `AxiosConfig`：请求参数结构（`url` / `method` / `params` / `data` / `header` / `responseType`）
- `IResponse<T>`：业务响应结构（`code` + `data`）

## 多端脚本与工程配置

- 除 H5、微信小程序外，还内置多端脚本：`dev/build:mp-alipay`、`mp-baidu`、`mp-jd`、`mp-kuaishou`、`mp-lark`、`mp-qq`、`mp-toutiao`、`mp-xhs`、`quickapp-webview` 等
- `postcss.config.ts`：仅启用 `autoprefixer`
- `tsconfig.json`：继承 `@vue/tsconfig`，类型检查命令 `pnpm type-check`
- `manifest.json`：
  - `mp-weixin.appid` 为空，运行前需填写自己的 AppID
  - `setting.urlCheck: false`（开发期关闭合法域名校验）、`lazyCodeLoading: requiredComponents`、`optimization.subPackages: true`
  - `requiredPrivateInfos` 声明了 `getLocation / chooseLocation` 及位置权限描述，但项目当前未使用定位能力

## 内置能力说明

### 环境配置 `src/config/index.ts`
按运行平台（`mp-weixin` / `web`）和微信环境（`develop` / `trial` / `release`）自动匹配接口地址：

```ts
import { BASE_URL, LOCAL_URL } from '@/config'
```

- `BASE_URL`：当前环境的正式接口域名
- `LOCAL_URL`：本地联调地址（默认 `http://localhost:8888`）

### 网络请求 `src/api/request.ts`
基于 `uni-ajax` 封装，默认使用 `LOCAL_URL`，请求头自动携带 `Bearer token`，并统一处理登录过期和业务错误码。

```ts
import requests from '@/api/request'

// GET
const res = await requests.get('/recipient-address/query', { pageNo: 1, pageSize: 10 })

// POST / PUT / DELETE
await requests.post('/user/login', { username: 'admin', password: '123456' })
await requests.put('/user/info', { name: '张三' })
await requests.delete('/user/1')
```

- `token` 从本地存储的 `token` 字段读取，可先通过 `useSetStorageSync('token', 'xxx')` 写入
- `401 / 403`：清除登录态并跳转登录页 `/subPackageOne/pages/login/index`
- `500 / 601` 及其他异常码：自动 Toast 提示并 reject
- 如需切换线上域名，将 `request.ts` 中的 `baseURL` 改为 `BASE_URL`

### 接口定义示例 `src/api/list/index.ts`
```ts
import { getAddress } from '@/api/list'

// 收货地址列表
const res = await getAddress()
```

### 用户状态 `src/store/modules/user/index.ts`
Pinia 已在 `main.ts` 中全局注册，页面中直接使用：

```ts
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()
userStore.setUserInfo({ id: 1, name: '张三', role: 'admin' })
console.log(userStore.userInfo)
```

### 工具函数 `src/utils/tools.ts`
```ts
import {
  useCallPhone, useCopyContent, useToast, useModal,
  useLoading, useCloseLoading,
  useSetStorageSync, useGetStorageSync, useRemoveStorageSync, useClearStorageSync,
  useNavigateTo, useRedirectTo, useReLaunch, useParseNavigateQuery,
  useGenerateUUID, usePullUpPayment,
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
  paySign: '签名',
})
```

## z-paging 能力演示（分页页）

`components/panels/PagingPanel.vue` 通过切换标签演示 5 种能力：

| 模式 | 关键配置 |
| --- | --- |
| 基础列表 | `@query` 回调 + `paging.complete(list)` 分页返回 |
| 空状态 | `empty-view-text`、`:show-empty-view-reload="true"`、`empty-view-reload-text`（插画使用 z-paging 内置默认图） |
| 自定义文案 | `loading-more-default-text`、`loading-more-loading-text`、`loading-more-no-more-text`、`refresher-default-text` |
| 虚拟列表 | `use-virtual-list` + `#cell` 插槽 + `fixed-cell-height="140rpx"` |
| 聊天模式 | `use-chat-record-mode`，向上加载历史数据，cell 需 `transform: scaleY(-1)` 转正 |

- 虚拟列表必须使用 `#cell` 插槽渲染，默认插槽的 `v-for` 列表要在该模式下隐藏，否则会出现重复列表
- `fixed-cell-height` 传数字会被当作 px，需传 `'140rpx'` 这类带单位字符串
- 虚拟列表、聊天模式使用独立的 `v-if` 实例，基础 / 空状态 / 自定义文案共用一个实例；切换时先清空 `dataList`，组内切换调用 `reload()`，组间切换由新实例自动查询
- 小程序端不要依赖 `:key` 强制重建组件，用 `v-if` 控制实例更可靠
- `use-virtual-list`、`use-chat-record-mode`、`fixed-cell-height` 等多词属性通过 `v-bind` 传 camelCase 对象（如 `{ useVirtualList: true }`），避免静态 kebab 属性绑定不到 props
- 聊天模式默认把顶部加载更多渲染为 loading（`chatLoadingMoreDefaultAsLoading` 默认 `true`），列表未滚动触发加载时会一直转圈；演示中设为 `false`，改为显示「点击查看更早的消息」
- 空状态使用 z-paging 内置插画，也可通过 `empty-view-img` 传入自定义图片（`src/static` 目录当前为空）
