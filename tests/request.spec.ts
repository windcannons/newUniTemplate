import { beforeEach, describe, expect, it, vi } from 'vitest'

const storage = new Map<string, unknown>()
const requestMock = vi.fn()
const reLaunchMock = vi.fn()

async function loadRequest() {
  const { default: requests } = await import('../src/api/request')
  return requests
}

describe('request', () => {
  beforeEach(() => {
    vi.resetModules()
    storage.clear()
    requestMock.mockReset()
    reLaunchMock.mockReset()
    reLaunchMock.mockImplementation(({ complete }) => complete?.())
    vi.stubGlobal('uni', {
      getAppBaseInfo: () => ({ uniPlatform: 'web' }),
      getStorageSync: (key: string) => storage.get(key) ?? '',
      setStorageSync: (key: string, value: unknown) => storage.set(key, value),
      removeStorageSync: (key: string) => storage.delete(key),
      clearStorageSync: () => storage.clear(),
      request: requestMock,
      reLaunch: reLaunchMock,
      showLoading: vi.fn(),
      hideLoading: vi.fn(),
      showToast: vi.fn(),
      $emit: vi.fn()
    })
  })

  it('携带 token 并解包成功响应', async () => {
    storage.set('token', 'abc')
    requestMock.mockImplementation(options => {
      options.complete({ statusCode: 200, data: { code: 200, data: { id: 1 } } })
    })
    const requests = await loadRequest()

    await expect(requests.get<{ id: number }>('/success')).resolves.toEqual({
      code: 200,
      data: { id: 1 }
    })
    expect(requestMock.mock.calls[0][0].header.Authorization).toBe('Bearer abc')
  })

  it('401 刷新 token 后重试原请求', async () => {
    storage.set('token', 'old-token')
    storage.set('refresh_token', 'old-refresh')
    let profileRequests = 0
    requestMock.mockImplementation(options => {
      if (options.url.includes('/auth/refresh')) {
        options.complete({
          statusCode: 200,
          data: { code: 200, data: { token: 'new-token', refreshToken: 'new-refresh' } }
        })
        return
      }

      profileRequests += 1
      options.complete({
        statusCode: 200,
        data:
          profileRequests === 1
            ? { code: 401, message: '登录已过期' }
            : { code: 200, data: { id: 1 } }
      })
    })
    const requests = await loadRequest()

    await expect(requests.get<{ id: number }>('/profile', {}, { silent: true })).resolves.toEqual({
      code: 200,
      data: { id: 1 }
    })
    expect(profileRequests).toBe(2)
    expect(storage.get('token')).toBe('new-token')
    expect(requestMock.mock.calls[2][0].header.Authorization).toBe('Bearer new-token')
  })

  it('HTTP 401 且缺少刷新凭证时清理登录态', async () => {
    storage.set('token', 'expired-token')
    requestMock.mockImplementation(options => {
      options.complete({ statusCode: 401, data: { message: 'HTTP 登录已过期' } })
    })
    const requests = await loadRequest()

    await expect(requests.get('/http-401', {}, { silent: true })).rejects.toThrow('缺少刷新凭证')
    expect(storage.has('token')).toBe(false)
    expect(reLaunchMock).toHaveBeenCalled()
  })
})
