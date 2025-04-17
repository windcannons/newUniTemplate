# uni-wheat-shop-weapp

- 技术架构：uniapp + vue 3.5 + pinia 2 + vite 6 + tailwindcss + uv-ui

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
