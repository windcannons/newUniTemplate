import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  clearAuthStorage,
  getRefreshToken,
  getToken,
  getUserInfo,
  setTokenStorage,
  setUserInfoStorage,
} from '@/utils/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const refreshToken = ref('')
  const userInfo = ref<Record<string, any>>({})
  const inited = ref(false)

  const isLogin = computed(() => !!token.value)

  /** 从本地存储同步登录态（App onShow、请求刷新 token 后调用） */
  const sync = () => {
    token.value = getToken()
    refreshToken.value = getRefreshToken()
    userInfo.value = getUserInfo()
    inited.value = true
  }

  const setAuth = (data: { token: string; refreshToken?: string }) => {
    token.value = data.token
    if (data.refreshToken !== undefined) refreshToken.value = data.refreshToken
    setTokenStorage(data.token, data.refreshToken)
  }

  const setUserInfo = (data: Record<string, any>) => {
    userInfo.value = data
    setUserInfoStorage(data)
  }

  const clearAuth = () => {
    token.value = ''
    refreshToken.value = ''
    userInfo.value = {}
    clearAuthStorage()
  }

  return {
    token,
    refreshToken,
    userInfo,
    inited,
    isLogin,
    sync,
    setAuth,
    setUserInfo,
    clearAuth,
  }
})
