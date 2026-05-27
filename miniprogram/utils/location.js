/**
 * 位置相关工具
 */

const api = require('./api')

function getLocation() {
  return new Promise((resolve, reject) => {
    wx.getLocation({
      type: 'gcj02',
      success: res => {
        const loc = {
          latitude: res.latitude,
          longitude: res.longitude
        }
        resolve(loc)
      },
      fail: err => {
        if (err.errMsg.indexOf('auth deny') !== -1 || err.errMsg.indexOf('authorize') !== -1) {
          reject({ code: 'AUTH_DENY', message: '请授权位置信息' })
        } else {
          reject({ code: 'LOCATION_FAIL', message: '获取位置失败' })
        }
      }
    })
  })
}

function getLocationWithAuth() {
  return getLocation().catch(err => {
    if (err.code === 'AUTH_DENY') {
      return new Promise((resolve, reject) => {
        wx.showModal({
          title: '需要位置授权',
          content: '请在设置中开启位置权限，以便搜索附近的球友',
          confirmText: '去设置',
          success: res => {
            if (res.confirm) {
              wx.openSetting({
                success: settingRes => {
                  if (settingRes.authSetting['scope.userLocation']) {
                    getLocation().then(resolve).catch(reject)
                  } else {
                    reject({ code: 'AUTH_DENY', message: '未授权位置信息' })
                  }
                }
              })
            } else {
              reject(err)
            }
          }
        })
      })
    }
    throw err
  })
}

function updateUserLocation() {
  return getLocation().then(loc => {
    return api.updateLocation(loc.longitude, loc.latitude).then(() => loc)
  }).catch(() => null)
}

function calcDistance(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180
  const dLat = (lat2 - lat1) * rad
  const dLng = (lng2 - lng1) * rad
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return 6371000 * c
}

function formatDistance(meters) {
  if (meters < 100) return '100m内'
  if (meters < 1000) return Math.round(meters) + 'm'
  if (meters < 10000) return (meters / 1000).toFixed(1) + 'km'
  return Math.round(meters / 1000) + 'km'
}

module.exports = {
  getLocation,
  getLocationWithAuth,
  updateUserLocation,
  calcDistance,
  formatDistance
}
