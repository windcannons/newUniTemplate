import ajax, { type AjaxInstance, type AjaxRequestConfig, type AjaxResponse } from 'uni-ajax'
import { useToast } from '@/utils/tools'
import type { AxiosConfig, IResponse } from '@/typings/axios'
import { BASE_URL } from '@/config'
import { clearAuthStorage, getRefreshToken, getToken, LOGIN_PAGE, setTokenStorage } from '@/utils/auth'
import { reportError } from '@/utils/errors'

type RequestMethod = 'get' | 'post' | 'put' | 'delete'

export interface RequestOptions {
  /** 显示全局 loading，传字符串自定义文案 */
  loading?: boolean | string
  /** 是否对相同请求去重（默认 GET 开启） */
  dedupe?: boolean
  /** 不弹出错误 Toast（刷新 token 等内部请求使用） */
  silent?: boolean
}

class AuthError extends Error {
  code = 401
  constructor(message = '登录状态已过期') {
    super(message)
    this.name = 'AuthError'
  }
}

const useRequest: AjaxInstance<AjaxRequestConfig> = ajax.create({
  // 按运行环境自动切换：小程序看微信 envVersion，H5 看构建模式（见 src/config）
  baseURL: BASE_URL,
  timeout: 10000,
})

useRequest.interceptors.request.use(
  (request: AjaxRequestConfig) => {
    const token = getToken()
    if (token) request.header.Authorization = `Bearer ${token}`
    return request
  },
  (error) => Promise.reject(error),
)

useRequest.interceptors.response.use(
  (response: AjaxResponse) => {
    const body = response.data || {}
    const code = body.code ?? 200
    const message = body.msg || body.message || '系统接口发生未知错误'
    if (code === 401 || code === 403) return Promise.reject(new AuthError(message))
    if (code !== 200) {
      const error = new Error(message) as Error & { code?: number }
      error.code = code
      return Promise.reject(error)
    }
    return Promise.resolve(body)
  },
  (error) => {
    // uni-ajax 对非 2xx 会直接 reject，这里单独识别 HTTP 401/403，
    // 让 execute() 走刷新 token / 跳登录流程
    const statusCode = error?.statusCode
    if (statusCode === 401 || statusCode === 403) {
      const body = error?.data || {}
      return Promise.reject(new AuthError(body.msg || body.message || '登录状态已过期'))
    }

    let message = error?.errMsg || error?.message || '系统接口发生未知错误'
    if (message === 'Network Error') {
      message = '后端接口连接异常'
    } else if (message.includes('timeout')) {
      message = '系统接口请求超时'
    } else if (message.includes('Request failed with status code')) {
      message = `系统接口${message.slice(-3)}异常`
    }
    return Promise.reject(new Error(message))
  },
)

/* ----------------------------- loading 计数 ----------------------------- */
let loadingCount = 0

const openLoading = (title: string) => {
  if (loadingCount === 0) uni.showLoading({ title, mask: true })
  loadingCount++
}

const closeLoading = () => {
  loadingCount = Math.max(0, loadingCount - 1)
  if (loadingCount === 0) uni.hideLoading()
}

/* ----------------------------- 登录态刷新 ----------------------------- */
let refreshing: Promise<void> | null = null
let redirecting = false

const handleAuthFail = () => {
  clearAuthStorage()
  if (redirecting) return
  redirecting = true
  useToast({ message: '登录状态已过期' })
  uni.reLaunch({
    url: LOGIN_PAGE,
    complete: () => {
      redirecting = false
    },
  })
}

/**
 * 刷新登录态：并发 401 只触发一次刷新
 * 刷新接口约定为 POST /auth/refresh，返回 { token, refreshToken }，按后端实际接口调整
 */
const refreshAuth = (): Promise<void> => {
  if (!refreshing) {
    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      handleAuthFail()
      return Promise.reject(new AuthError('缺少刷新凭证'))
    }
    refreshing = (useRequest.post('/auth/refresh', { refreshToken }) as Promise<any>)
      .then((res: any) => {
        const data = res?.data ?? res
        if (!data?.token) throw new Error('刷新登录态失败')
        setTokenStorage(data.token, data.refreshToken)
      })
      .catch((error) => {
        handleAuthFail()
        throw error
      })
      .finally(() => {
        refreshing = null
      })
  }
  return refreshing
}

/* ----------------------------- 请求去重 ----------------------------- */
const pending = new Map<string, Promise<any>>()

const buildKey = (method: RequestMethod, url: string, payload: unknown) => {
  try {
    return `${method}:${url}:${JSON.stringify(payload ?? {})}`
  } catch {
    return `${method}:${url}`
  }
}

const execute = async <T>(
  method: RequestMethod,
  url: string,
  payload: any,
  options: RequestOptions & { retried?: boolean },
  config: AjaxRequestConfig,
): Promise<IResponse<T>> => {
  const { loading, silent, retried } = options
  if (loading) openLoading(typeof loading === 'string' ? loading : '加载中...')
  try {
    let result: any
    if (method === 'get') result = await useRequest.get(url, payload, config)
    else if (method === 'post') result = await useRequest.post(url, payload, config)
    else if (method === 'put') result = await useRequest.put(url, payload, config)
    else result = await useRequest.delete(url, payload, config)
    return result as IResponse<T>
  } catch (error) {
    if (error instanceof AuthError) {
      if (!retried) {
        await refreshAuth()
        // 刷新成功后重试一次原请求（loading 由外层统一关闭）
        return execute<T>(method, url, payload, { ...options, retried: true }, config)
      }
      handleAuthFail()
    }
    const message = (error as Error)?.message || '请求失败'
    if (!silent) useToast({ message })
    reportError({ type: 'request', message, url, extra: { method, payload } })
    throw error
  } finally {
    if (loading) closeLoading()
  }
}

const request = <T>(
  method: RequestMethod,
  url: AxiosConfig['url'],
  payload: any,
  options: RequestOptions = {},
): Promise<IResponse<T>> => {
  const { loading, dedupe = method === 'get', silent, ...config } = options
  const key = buildKey(method, url, payload)
  const existed = dedupe ? pending.get(key) : undefined
  if (existed) return existed as Promise<IResponse<T>>

  const promise = execute<T>(method, url, payload, { loading, silent }, config as AjaxRequestConfig)
  if (dedupe) {
    pending.set(key, promise)
    const clear = () => pending.delete(key)
    promise.then(clear, clear)
  }
  return promise
}

class requests {
  post = <T = any>(url: AxiosConfig['url'], data: AxiosConfig['data'] = {}, options: RequestOptions = {}) =>
    request<T>('post', url, data, options)

  put = <T = any>(url: AxiosConfig['url'], data: AxiosConfig['data'] = {}, options: RequestOptions = {}) =>
    request<T>('put', url, data, options)

  get = <T = any>(url: AxiosConfig['url'], params: AxiosConfig['params'] = {}, options: RequestOptions = {}) =>
    request<T>('get', url, params, options)

  delete = <T = any>(url: AxiosConfig['url'], params: AxiosConfig['params'] = {}, options: RequestOptions = {}) =>
    request<T>('delete', url, params, options)
}

export default new requests()
