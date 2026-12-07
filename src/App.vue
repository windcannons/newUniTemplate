<script setup lang="ts">
import { onLaunch, onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/modules/user'
import { setupErrorHandler } from '@/utils/errors'
import { setupPrivacyCheck } from '@/utils/privacy'
import { setupUpdateManager } from '@/utils/update'

onLaunch(() => {
  useUserStore().sync()
  setupErrorHandler()
  setupUpdateManager()
  setupPrivacyCheck()
})

onShow(() => {
  // 请求层刷新 token / 清除登录态后，回到前台时同步一次
  useUserStore().sync()
})
</script>

<style>
page {
  --app-primary: #16a085;
  --app-primary-dark: #0e7c66;
  --app-primary-soft: rgba(22, 160, 133, 0.12);
  --app-bg: #f6fffc;
  --app-card: #ffffff;
  --app-border: #eef2f0;
  --app-text: #1f2937;
  --app-text-2: #475569;
  --app-text-3: #9aa3af;
  --app-skeleton: #e8edf2;
  --app-shadow: 0 6rpx 20rpx rgba(31, 41, 55, 0.05);
  --app-grad-home: linear-gradient(160deg, #e7fbf4, #cdf3e8, #f6fffc);
  --app-grad-discover: linear-gradient(160deg, #edf3ff, #dbe6ff, #f8fbff);
  --app-grad-mine: linear-gradient(160deg, #fff6e9, #ffe7cf, #fffbf5);
  --app-grad-paging: linear-gradient(180deg, #eff6ff, #e0ecff 46%, #f7fbff);
  background: var(--app-bg);
  color: var(--app-text);
}
</style>
