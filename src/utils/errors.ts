export interface AppErrorPayload {
  type: 'error' | 'unhandledrejection' | 'request'
  message: string
  stack?: string
  url?: string
  extra?: Record<string, any>
}

const normalize = (error: unknown): AppErrorPayload => {
  if (error instanceof Error) {
    return { type: 'error', message: error.message, stack: error.stack }
  }
  if (typeof error === 'string') return { type: 'error', message: error }
  return { type: 'error', message: '未知错误', extra: { error } }
}

/**
 * 统一错误上报入口：
 * 1. 控制台输出，方便开发排查
 * 2. 通过 uni.$emit('app:error') 抛出，便于接入监控平台
 */
export const reportError = (payload: AppErrorPayload | unknown) => {
  const data: AppErrorPayload =
    payload && typeof payload === 'object' && 'message' in (payload as AppErrorPayload) && 'type' in (payload as AppErrorPayload)
      ? (payload as AppErrorPayload)
      : normalize(payload)

  console.error('[app-error]', data)
  uni.$emit('app:error', data)
  return data
}

export const setupErrorHandler = () => {
  uni.onError?.((error: unknown) => {
    reportError(normalize(error))
  })

  uni.onUnhandledRejection?.((res: { reason?: unknown }) => {
    reportError({ ...normalize(res?.reason), type: 'unhandledrejection' })
  })
}
