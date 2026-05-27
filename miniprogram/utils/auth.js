/**
 * 登录与鉴权逻辑
 */

const api = require('./api')

const AUTH_KEY = 'billiard_user_info'

function silentLogin() {
  const cached = wx.getStorageSync(AUTH_KEY)
  if (cached && cached._id) {
    return Promise.resolve(cached)
  }
  return api.login().then(res => {
    const { userInfo } = res
    if (userInfo) {
      wx.setStorageSync(AUTH_KEY, userInfo)
    }
    return { userInfo, isNewUser: res.isNewUser }
  })
}

function getLocalUser() {
  return wx.getStorageSync(AUTH_KEY) || null
}

function updateLocalUser(data) {
  const current = getLocalUser() || {}
  const updated = { ...current, ...data }
  wx.setStorageSync(AUTH_KEY, updated)
  const app = getApp()
  if (app) app.globalData.userInfo = updated
  return updated
}

function clearLocalUser() {
  wx.removeStorageSync(AUTH_KEY)
  const app = getApp()
  if (app) {
    app.globalData.userInfo = null
    app.globalData.isLoggedIn = false
  }
}

function ensureLogin() {
  return new Promise((resolve, reject) => {
    const user = getLocalUser()
    if (user && user._id) {
      resolve(user)
      return
    }
    silentLogin().then(res => {
      resolve(res.userInfo || res)
    }).catch(reject)
  })
}

function isProfileComplete(user) {
  return !!(user && user.nickname && user.avatarUrl)
}

module.exports = {
  silentLogin,
  getLocalUser,
  updateLocalUser,
  clearLocalUser,
  ensureLogin,
  isProfileComplete
}
