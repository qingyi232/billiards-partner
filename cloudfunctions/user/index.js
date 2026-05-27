const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command
const usersCol = db.collection('users')

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action } = event

  const handlers = { login, updateProfile, updateLocation, getProfile }
  const handler = handlers[action]
  if (!handler) {
    return { code: 40000, message: '未知操作: ' + action }
  }

  try {
    return await handler(event, openid)
  } catch (err) {
    console.error(`[user/${action}] error:`, err)
    return { code: 50001, message: '服务器内部错误' }
  }
}

async function login(_event, openid) {
  const { data } = await usersCol.where({ _openid: openid }).limit(1).get()
  if (data.length > 0) {
    return { code: 0, data: { userInfo: data[0], isNewUser: false } }
  }

  const now = new Date()
  const newUser = {
    _openid: openid,
    nickname: '',
    avatarUrl: '',
    gender: 0,
    poolLevel: 0,
    poolYears: 0,
    bio: '',
    wechatId: '',
    showWechat: false,
    location: null,
    locationUpdatedAt: null,
    creditScore: 100,
    totalGames: 0,
    onlineStatus: 1,
    createdAt: now,
    updatedAt: now
  }

  const addRes = await usersCol.add({ data: newUser })
  newUser._id = addRes._id
  return { code: 0, data: { userInfo: newUser, isNewUser: true } }
}

async function updateProfile(event, openid) {
  const allowFields = ['nickname', 'avatarUrl', 'gender', 'poolLevel', 'poolYears', 'bio', 'wechatId']
  const updateData = {}

  for (const field of allowFields) {
    if (event[field] !== undefined) {
      updateData[field] = event[field]
    }
  }

  if (updateData.nickname && updateData.nickname.length > 20) {
    return { code: 40001, message: '昵称最多20个字符' }
  }
  if (updateData.bio && updateData.bio.length > 200) {
    return { code: 40001, message: '个人简介最多200个字符' }
  }

  if (Object.keys(updateData).length === 0) {
    return { code: 40001, message: '没有需要更新的字段' }
  }

  updateData.updatedAt = new Date()

  const { stats } = await usersCol.where({ _openid: openid }).update({
    data: updateData
  })

  if (stats.updated === 0) {
    return { code: 40400, message: '用户不存在' }
  }

  const { data } = await usersCol.where({ _openid: openid }).limit(1).get()
  return { code: 0, data: data[0] }
}

async function updateLocation(event, openid) {
  const { longitude, latitude } = event
  if (!longitude || !latitude) {
    return { code: 40001, message: '经纬度不能为空' }
  }

  const point = db.Geo.Point(longitude, latitude)
  await usersCol.where({ _openid: openid }).update({
    data: {
      location: point,
      locationUpdatedAt: new Date(),
      updatedAt: new Date()
    }
  })
  return { code: 0, data: null }
}

async function getProfile(event, openid) {
  const { userId } = event
  if (!userId) {
    return { code: 40001, message: 'userId 不能为空' }
  }

  const { data } = await usersCol.doc(userId).get().catch(() => ({ data: null }))
  if (!data) {
    return { code: 40400, message: '用户不存在' }
  }

  const profile = { ...data }
  if (data._openid !== openid) {
    delete profile.wechatId
  }
  delete profile._openid

  return { code: 0, data: profile }
}
