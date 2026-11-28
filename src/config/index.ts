import { useGetSystemInfoSyncPlatform, useWChartMiniProgramsPlatform } from '@/utils/tools'

const platform = useGetSystemInfoSyncPlatform()
const mpEnvVersion = platform === 'mp-weixin' ? useWChartMiniProgramsPlatform() : 'develop'

/** 接口地址统一在根目录 .env 中维护，变量必须以 VITE_ 开头 */
const PROD_URL: string = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com'
const TEST_URL: string = import.meta.env.VITE_API_TEST_URL || 'https://api-test.example.com'

/** 本地联调地址 */
export const LOCAL_URL: string = import.meta.env.VITE_API_LOCAL_URL || 'http://localhost:8888'

/**
 * 正式接口地址：
 * - 小程序：微信运行版本 release 用线上，develop / trial 用测试
 * - H5：生产构建用线上，开发用测试
 */
const isProd = platform === 'mp-weixin' ? mpEnvVersion === 'release' : import.meta.env.PROD

export const BASE_URL = isProd ? PROD_URL : TEST_URL
