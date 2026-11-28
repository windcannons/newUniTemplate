/**
 * 微信小程序隐私协议检查
 * 说明：这里只做了最小可用的拦截与确认弹窗，正式项目建议替换为自定义隐私弹窗，
 * 并使用 <button open-type="agreePrivacyAuthorization"> 让用户主动同意。
 */
export const setupPrivacyCheck = () => {
  // #ifdef MP-WEIXIN
  const wxApi = (globalThis as any).wx
  if (!wxApi?.onNeedPrivacyAuthorization) return

  wxApi.onNeedPrivacyAuthorization((resolve: (result: { event: string; buttonId?: string }) => void) => {
    uni.showModal({
      title: '隐私保护提示',
      content: '使用相关功能前，请阅读并同意《用户隐私保护指引》',
      confirmText: '同意',
      cancelText: '不同意',
      success: ({ confirm }) => {
        if (confirm) {
          resolve({ event: 'agree', buttonId: 'privacy-agree' })
        } else {
          resolve({ event: 'disagree' })
        }
      },
      fail: () => resolve({ event: 'disagree' }),
    })
  })

  wxApi.getPrivacySetting?.({
    success: (res: { needAuthorization?: boolean }) => {
      if (res?.needAuthorization) {
        wxApi.openPrivacyContract?.()
      }
    },
  })
  // #endif
}
