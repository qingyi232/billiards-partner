/**
 * 云函数调用封装
 * 统一入口、错误处理、loading 管理
 */

function callCloud(name, data = {}, options = {}) {
  const { showLoading = false, loadingText = '加载中...' } = options

  if (showLoading) {
    wx.showLoading({ title: loadingText, mask: true })
  }

  return wx.cloud.callFunction({
    name,
    data
  }).then(res => {
    if (showLoading) wx.hideLoading()
    const result = res.result
    if (result && result.code === 0) {
      return result.data
    }
    const err = new Error(result?.message || '请求失败')
    err.code = result?.code || -1
    throw err
  }).catch(err => {
    if (showLoading) wx.hideLoading()
    if (!err.code) {
      err.code = -1
      err.message = err.message || '网络异常，请稍后重试'
    }
    throw err
  })
}

const api = {
  // ---- 用户模块 ----
  login() {
    return callCloud('user', { action: 'login' })
  },
  updateProfile(data) {
    return callCloud('user', { action: 'updateProfile', ...data }, { showLoading: true, loadingText: '保存中...' })
  },
  updateLocation(longitude, latitude) {
    return callCloud('user', { action: 'updateLocation', longitude, latitude })
  },
  getProfile(userId) {
    return callCloud('user', { action: 'getProfile', userId })
  },

  // ---- 搜索模块 ----
  searchPlayers(params) {
    return callCloud('nearby', { action: 'searchPlayers', ...params })
  },
  searchAppointments(params) {
    return callCloud('nearby', { action: 'searchAppointments', ...params })
  },

  // ---- 约球模块 ----
  createAppointment(data) {
    return callCloud('appointment', { action: 'create', ...data }, { showLoading: true, loadingText: '发布中...' })
  },
  joinAppointment(appointmentId) {
    return callCloud('appointment', { action: 'join', appointmentId }, { showLoading: true, loadingText: '报名中...' })
  },
  leaveAppointment(appointmentId) {
    return callCloud('appointment', { action: 'leave', appointmentId }, { showLoading: true })
  },
  cancelAppointment(appointmentId) {
    return callCloud('appointment', { action: 'cancel', appointmentId }, { showLoading: true })
  },
  getAppointmentDetail(appointmentId) {
    return callCloud('appointment', { action: 'detail', appointmentId })
  },
  getMyAppointments(type, page = 1, size = 20) {
    return callCloud('appointment', { action: 'myList', type, page, size })
  },

  // ---- 留言模块 ----
  addComment(data) {
    return callCloud('comment', { action: 'add', ...data }, { showLoading: true })
  },
  getComments(appointmentId, page = 1, size = 20) {
    return callCloud('comment', { action: 'list', appointmentId, page, size })
  },
  deleteComment(commentId) {
    return callCloud('comment', { action: 'delete', commentId }, { showLoading: true })
  },

  // ---- 评价模块 ----
  submitRating(data) {
    return callCloud('rating', { action: 'submit', ...data }, { showLoading: true, loadingText: '提交中...' })
  },
  getUserRatings(userId, page = 1, size = 20) {
    return callCloud('rating', { action: 'getUserRatings', userId, page, size })
  }
}

module.exports = api
