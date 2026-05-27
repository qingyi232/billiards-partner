const api = require('../../utils/api')
const auth = require('../../utils/auth')
const locationUtil = require('../../utils/location')
const format = require('../../utils/format')

Page({
  data: {
    locationText: '定位中...',
    appointments: [],
    players: [],
    loadingAppointments: true,
    loadingPlayers: true,
    location: null
  },

  onLoad() {
    this.initPage()
  },

  onShow() {
    if (this.data.location) {
      this.loadData()
    }
  },

  onPullDownRefresh() {
    this.initPage().then(() => wx.stopPullDownRefresh())
  },

  async initPage() {
    await auth.ensureLogin()

    try {
      const loc = await locationUtil.getLocationWithAuth()
      this.setData({ location: loc, locationText: '已定位' })
      locationUtil.updateUserLocation()
      this.loadData()
    } catch (err) {
      this.setData({
        locationText: '未定位',
        loadingAppointments: false,
        loadingPlayers: false
      })
      if (err.code === 'AUTH_DENY') {
        wx.showToast({ title: '请授权位置以查看附近信息', icon: 'none' })
      }
    }
  },

  loadData() {
    const { longitude, latitude } = this.data.location
    this.loadAppointments(longitude, latitude)
    this.loadPlayers(longitude, latitude)
  },

  async loadAppointments(lng, lat) {
    this.setData({ loadingAppointments: true })
    try {
      const res = await api.searchAppointments({ lng, lat, size: 5 })
      const list = (res.list || []).map(item => ({
        ...item,
        playTimeText: format.playTimeDisplay(item.playTime),
        poolTypeText: format.poolType(item.poolType),
        distanceText: locationUtil.formatDistance(item.distance)
      }))
      this.setData({ appointments: list, loadingAppointments: false })
    } catch (err) {
      console.error('加载约球列表失败:', err)
      this.setData({ appointments: [], loadingAppointments: false })
    }
  },

  async loadPlayers(lng, lat) {
    this.setData({ loadingPlayers: true })
    try {
      const res = await api.searchPlayers({ lng, lat, size: 10 })
      const list = (res.list || []).map(item => ({
        ...item,
        levelText: format.poolLevel(item.poolLevel),
        distanceText: locationUtil.formatDistance(item.distance),
        statusText: format.onlineStatus(item.onlineStatus)
      }))
      this.setData({ players: list, loadingPlayers: false })
    } catch (err) {
      console.error('加载附近搭子失败:', err)
      this.setData({ players: [], loadingPlayers: false })
    }
  },

  refreshLocation() {
    this.setData({ locationText: '定位中...' })
    this.initPage()
  },

  goSearch() {
    wx.navigateTo({ url: '/pages/search/search' })
  },

  goCreateAppointment() {
    const user = auth.getLocalUser()
    if (!auth.isProfileComplete(user)) {
      wx.showModal({
        title: '完善资料',
        content: '发起约球前请先完善个人资料',
        confirmText: '去完善',
        success: res => {
          if (res.confirm) wx.navigateTo({ url: '/pages/mine/edit/edit' })
        }
      })
      return
    }
    wx.navigateTo({ url: '/pages/appointment/create/create' })
  },

  goAppointmentList() {
    wx.switchTab({ url: '/pages/appointment/list/list' })
  },

  goVenueSearch() {
    wx.navigateTo({ url: '/pages/venue/search/search' })
  },

  goNearbyPlayers() {
    wx.navigateTo({ url: '/pages/search/search?tab=players' })
  },

  goAppointmentDetail(e) {
    const id = e.detail?._id || e.currentTarget?.dataset?.id
    if (id) wx.navigateTo({ url: '/pages/appointment/detail/detail?id=' + id })
  },

  goPlayerProfile(e) {
    const id = e.detail?._id || e.currentTarget?.dataset?.id
    if (id) wx.navigateTo({ url: '/pages/player/profile/profile?id=' + id })
  }
})
