import { useGetStorageSync, useRemoveStorageSync, useSetStorageSync } from '@/utils/tools'

export const TOKEN_KEY = 'token'
export const REFRESH_TOKEN_KEY = 'refresh_token'
export const USER_INFO_KEY = 'user_info'
export const LOGIN_PAGE = '/subPackageOne/pages/login/index'

export const getToken = () => (useGetStorageSync(TOKEN_KEY) as string) || ''

export const getRefreshToken = () => (useGetStorageSync(REFRESH_TOKEN_KEY) as string) || ''

export const getUserInfo = () => useGetStorageSync(USER_INFO_KEY) || {}

export const setTokenStorage = (token: string, refreshToken?: string) => {
  useSetStorageSync(TOKEN_KEY, token)
  if (refreshToken !== undefined) useSetStorageSync(REFRESH_TOKEN_KEY, refreshToken)
}

export const setUserInfoStorage = (userInfo: Record<string, any>) => {
  useSetStorageSync(USER_INFO_KEY, userInfo)
}

export const clearAuthStorage = () => {
  useRemoveStorageSync(TOKEN_KEY)
  useRemoveStorageSync(REFRESH_TOKEN_KEY)
  useRemoveStorageSync(USER_INFO_KEY)
}

export const redirectToLogin = () => {
  const pages = getCurrentPages()
  const current = pages[pages.length - 1]?.route || ''
  if (current === LOGIN_PAGE.replace(/^\//, '')) return
  uni.reLaunch({ url: LOGIN_PAGE })
}

/** 页面内登录态守卫：未登录时跳转登录页并返回 false */
export const requireLogin = () => {
  if (getToken()) return true
  redirectToLogin()
  return false
}
