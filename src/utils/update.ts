/**
 * 小程序版本更新检查（仅微信小程序生效）
 * 有新版本时提示用户重启，避免长期停留在旧版本
 */
export const setupUpdateManager = () => {
  // #ifdef MP-WEIXIN
  const wxApi = (globalThis as any).wx
  const updateManager = wxApi?.getUpdateManager?.()
  if (!updateManager) return

  updateManager.onUpdateReady?.(() => {
    uni.showModal({
      title: '更新提示',
      content: '新版本已经准备好，是否重启应用？',
      success: ({ confirm }) => {
        if (confirm) updateManager.applyUpdate?.()
      },
    })
  })

  updateManager.onUpdateFailed?.(() => {
    uni.showModal({
      title: '更新失败',
      content: '新版本下载失败，请删除当前小程序后重新打开',
      showCancel: false,
    })
  })
  // #endif
}
