App({
  globalData: {
    userInfo: null,
    isLoggedIn: false,
    location: null,
    systemInfo: null
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    wx.cloud.init({
      traceUser: true
    })

    this.globalData.systemInfo = wx.getSystemInfoSync()
    this.autoLogin()
  },

  autoLogin() {
    const auth = require('./utils/auth')
    auth.silentLogin().then(userInfo => {
      this.globalData.userInfo = userInfo
      this.globalData.isLoggedIn = true
      if (this.userInfoReadyCallback) {
        this.userInfoReadyCallback(userInfo)
      }
    }).catch(err => {
      console.warn('自动登录失败:', err)
    })
  }
})
