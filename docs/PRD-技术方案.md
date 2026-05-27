# 台球搭子 - 产品需求与技术方案文档

> 版本：v1.0 | 更新日期：2026-05-15

---

## 一、产品概述

### 1.1 产品定位
基于 LBS 的台球爱好者约球工具小程序。用户可以发布约球信息、搜索附近想打球的搭子、通过留言沟通后交换联系方式一起去球房。

### 1.2 目标用户
- 台球爱好者（休闲 & 业余选手）
- 想找人一起打球但身边没有固定球友的用户
- 到新城市出差/旅游想找当地球友的用户

### 1.3 商业模式
- **第一阶段**：免费工具，积累用户
- **第二阶段**：开通微信流量主广告（Banner + 激励视频 + 插屏）
- **第三阶段**：球房入驻推广、会员体系、赛事组织

---

## 二、认证与上架策略

| 项目 | 选择 | 说明 |
|------|------|------|
| 认证类型 | **个人认证（30元）** | 初期节省成本 |
| 小程序类目 | 「体育 > 体育工具」或「生活服务 > 生活工具」 | 避开社交类目，绕过资质要求 |
| 后端方案 | **微信云开发** | 零服务器成本，免域名备案 |
| 沟通方案 | **约球留言板 + 报名后交换微信号** | 不做即时聊天，规避社交审核 |
| 流量主 | 累计 1000 独立访客后开通 | 个人认证即可申请 |

### 上架审核注意事项
- 小程序名称不要出现"交友""社交""约会"等敏感词
- 推荐名称：「台球搭子」「约球助手」「球友圈」
- 功能描述定位为"台球运动信息工具"，强调工具属性
- 避免出现用户头像列表 + 即时聊天的典型社交 UI

---

## 三、功能模块设计

### 3.1 MVP 功能清单（第一阶段）

| 模块 | 功能 | 优先级 | 说明 |
|------|------|--------|------|
| **用户系统** | 微信静默登录 | P0 | `wx.cloud.callFunction` 获取 openId |
| | 个人资料编辑 | P0 | 昵称、头像、球龄、水平等级、个人简介 |
| | 微信号设置（可选填） | P0 | 报名约球后互相可见 |
| **LBS 搜索** | 获取当前位置 | P0 | `wx.getLocation` |
| | 搜索附近搭子 | P0 | 云数据库 `geoNear` 查询 |
| | 按距离/水平/在线状态筛选 | P1 | 筛选条件 |
| **约球** | 发起约球 | P0 | 选球房+时间+人数+费用方式 |
| | 约球列表（附近的约球） | P0 | 按距离排序 |
| | 报名参加约球 | P0 | 报名后双方互见微信号 |
| | 取消约球/退出约球 | P0 | 创建者取消 / 参与者退出 |
| **约球留言** | 约球帖子下留言 | P0 | 替代聊天功能 |
| | 留言通知 | P1 | 订阅消息推送"有人回复了你的约球" |
| **球房搜索** | 地图搜索附近球房 | P1 | 微信地图组件 + 腾讯地图搜索 API |
| | 球房导航 | P1 | 调用微信内置导航 |
| **评价系统** | 打完球后互评 | P1 | 守时/球技/人品 三维度评分 |
| | 信誉分展示 | P1 | 综合评分显示在个人资料 |
| **我的** | 我的约球（发起的+参加的） | P0 | 历史记录 |
| | 我的资料 | P0 | 编辑个人信息 |
| | 设置 | P1 | 隐私设置等 |

### 3.2 第二阶段功能（流量主开通后）

| 功能 | 说明 |
|------|------|
| Banner 广告 | 约球列表底部 |
| 激励视频广告 | "查看 TA 的联系方式"前观看 |
| 插屏广告 | 约球成功后展示 |
| 动态广场 | 发打球动态、晒成绩 |
| 更多球类 | 扩展到羽毛球、乒乓球等 |

### 3.3 第三阶段功能（企业认证后）

| 功能 | 说明 |
|------|------|
| 即时聊天 | 升级为真正的 IM |
| 球房入驻 | 球房付费推广 |
| 会员体系 | 免广告 + 身份标识 + 优先匹配 |
| 赛事组织 | 店内赛 / 城市赛报名 |
| 微信支付 | 赛事报名费、会员费 |

---

## 四、技术栈

| 层 | 技术 | 版本/说明 |
|----|------|-----------|
| 前端框架 | 微信小程序原生 | 基础库 >= 2.23.0 |
| UI 组件 | WeUI / 自定义组件 | 微信官方 UI 规范 |
| 地图 | 小程序 `<map>` 组件 | 内置腾讯地图 |
| 后端 | 微信云开发 | 云函数 Node.js 16+ |
| 数据库 | 云数据库 | MongoDB 协议，支持 GEO |
| 存储 | 云存储 | 头像、图片 |
| 消息推送 | 订阅消息 | 约球通知、留言通知 |
| 状态管理 | 小程序全局 globalData + 简单 store | 轻量级 |

---

## 五、数据模型设计（云数据库集合）

### 5.1 users 集合
```json
{
  "_id": "自动生成",
  "_openid": "微信openId（自动写入）",
  "nickname": "球友小王",
  "avatarUrl": "cloud://xxx",
  "gender": 1,
  "poolLevel": 2,
  "poolYears": 3,
  "bio": "喜欢打九球，周末常约",
  "wechatId": "wxid_xxx",
  "showWechat": false,
  "location": {
    "type": "Point",
    "coordinates": [116.397, 39.908]
  },
  "locationUpdatedAt": "2026-05-15T10:00:00Z",
  "creditScore": 100,
  "totalGames": 0,
  "onlineStatus": 1,
  "createdAt": "2026-05-15T10:00:00Z",
  "updatedAt": "2026-05-15T10:00:00Z"
}
```
**索引**：`location`（2dsphere）、`_openid`（唯一）、`poolLevel`

### 5.2 appointments 集合
```json
{
  "_id": "自动生成",
  "_openid": "创建者openId",
  "creatorId": "users集合_id",
  "creatorNickname": "球友小王",
  "creatorAvatar": "cloud://xxx",
  "title": "周六下午打九球",
  "poolType": 1,
  "venueName": "星牌台球俱乐部",
  "venueAddress": "XX路XX号",
  "venueLocation": {
    "type": "Point",
    "coordinates": [116.397, 39.908]
  },
  "playTime": "2026-05-17T14:00:00Z",
  "maxPlayers": 4,
  "currentPlayers": 1,
  "feeType": 1,
  "levelRequire": 0,
  "remark": "来者不拒，开心就好",
  "status": 1,
  "members": ["users集合_id_1"],
  "createdAt": "2026-05-15T10:00:00Z"
}
```
**索引**：`venueLocation`（2dsphere）、`playTime` + `status`（复合）、`_openid`

### 5.3 appointment_members 集合
```json
{
  "_id": "自动生成",
  "appointmentId": "appointments集合_id",
  "userId": "users集合_id",
  "_openid": "参与者openId",
  "nickname": "球友小李",
  "avatarUrl": "cloud://xxx",
  "wechatId": "wxid_xxx",
  "status": 1,
  "joinedAt": "2026-05-15T12:00:00Z"
}
```
**索引**：`appointmentId` + `userId`（唯一复合）

### 5.4 comments 集合
```json
{
  "_id": "自动生成",
  "appointmentId": "appointments集合_id",
  "_openid": "评论者openId",
  "userId": "users集合_id",
  "nickname": "球友小李",
  "avatarUrl": "cloud://xxx",
  "content": "我也想去！什么水平都行吗？",
  "replyTo": null,
  "replyToNickname": null,
  "createdAt": "2026-05-15T11:00:00Z"
}
```
**索引**：`appointmentId`（查询某帖子的所有评论）

### 5.5 ratings 集合
```json
{
  "_id": "自动生成",
  "appointmentId": "appointments集合_id",
  "fromUserId": "评价者_id",
  "toUserId": "被评价者_id",
  "_openid": "评价者openId",
  "punctuality": 5,
  "skillLevel": 4,
  "personality": 5,
  "comment": "很准时，球技不错",
  "createdAt": "2026-05-17T18:00:00Z"
}
```
**索引**：`appointmentId` + `fromUserId` + `toUserId`（唯一复合）

---

## 六、云函数清单（API 契约）

### 6.1 用户模块

```
云函数: user
action: login
说明: 静默登录，自动创建/返回用户信息
Req: {}（云函数自动获取 openid）
Res: { code: 0, data: { userInfo, isNewUser } }

action: updateProfile
Req: { nickname?, avatarUrl?, poolLevel?, poolYears?, bio?, wechatId?, gender? }
Res: { code: 0, data: { ...updatedUser } }
校验: nickname 长度 <= 20, bio <= 200

action: updateLocation
Req: { longitude: number, latitude: number }
Res: { code: 0 }

action: getProfile
Req: { userId }
Res: { code: 0, data: { ...userInfo（不含 wechatId 除非已互相报名约球） } }
```

### 6.2 搜索模块

```
云函数: nearby
action: searchPlayers
Req: { lng, lat, radius?: 5000, level?: 0, page?: 1, size?: 20 }
Res: { code: 0, data: { list: [{ _id, nickname, avatarUrl, poolLevel, distance, onlineStatus }], total } }

action: searchAppointments
Req: { lng, lat, radius?: 10000, poolType?: 0, page?: 1, size?: 20 }
Res: { code: 0, data: { list: [{ _id, title, venueName, playTime, currentPlayers, maxPlayers, distance, creatorNickname }], total } }
```

### 6.3 约球模块

```
云函数: appointment
action: create
Req: { title, poolType, venueName, venueAddress, venueLng, venueLat, playTime, maxPlayers, feeType, levelRequire?, remark? }
Res: { code: 0, data: { _id } }
校验: title 必填 <= 50, playTime > 当前时间, maxPlayers 2-20

action: join
Req: { appointmentId }
Res: { code: 0, data: { currentPlayers, wechatId: "创建者微信号" } }
Err: { code: 40901, message: "已满员" }
Err: { code: 40902, message: "不能加入自己的约球" }
Err: { code: 40903, message: "已经报名过了" }

action: leave
Req: { appointmentId }
Res: { code: 0 }

action: cancel
Req: { appointmentId }
Res: { code: 0 }
校验: 只有创建者可以取消

action: detail
Req: { appointmentId }
Res: { code: 0, data: { ...appointment, members: [...], comments: [...] } }

action: myList
Req: { type: "created" | "joined", page?, size? }
Res: { code: 0, data: { list, total } }
```

### 6.4 留言模块

```
云函数: comment
action: add
Req: { appointmentId, content, replyTo? }
Res: { code: 0, data: { _id } }
校验: content 必填 <= 500

action: list
Req: { appointmentId, page?, size? }
Res: { code: 0, data: { list, total } }

action: delete
Req: { commentId }
Res: { code: 0 }
校验: 只能删除自己的留言
```

### 6.5 评价模块

```
云函数: rating
action: submit
Req: { appointmentId, toUserId, punctuality: 1-5, skillLevel: 1-5, personality: 1-5, comment? }
Res: { code: 0 }
校验: 只能评价同一约球的参与者，每人只能评一次

action: getUserRatings
Req: { userId, page?, size? }
Res: { code: 0, data: { list, avgScore, total } }
```

---

## 七、页面结构

```
miniprogram/
├── pages/
│   ├── index/              # 首页（地图 + 附近搭子 + 热门约球）
│   ├── appointment/
│   │   ├── list/           # 约球列表
│   │   ├── create/         # 发起约球
│   │   └── detail/         # 约球详情（含留言）
│   ├── player/
│   │   └── profile/        # 球友主页
│   ├── search/             # 搜索页（筛选条件）
│   ├── mine/
│   │   ├── index/          # 我的（个人中心）
│   │   ├── edit/           # 编辑资料
│   │   ├── appointments/   # 我的约球
│   │   └── ratings/        # 我的评价
│   └── venue/
│       └── search/         # 球房搜索（地图）
├── components/
│   ├── appointment-card/   # 约球卡片
│   ├── player-card/        # 搭子卡片
│   ├── comment-item/       # 留言条目
│   ├── rating-stars/       # 评分星星
│   ├── empty-state/        # 空状态
│   └── location-picker/    # 位置选择器
├── utils/
│   ├── api.js              # 云函数调用封装
│   ├── auth.js             # 登录逻辑
│   ├── location.js         # 位置相关工具
│   └── format.js           # 格式化工具
├── images/                 # 静态图片
├── app.js
├── app.json
├── app.wxss
└── project.config.json

cloudfunctions/
├── user/                   # 用户云函数
├── nearby/                 # 搜索云函数
├── appointment/            # 约球云函数
├── comment/                # 留言云函数
└── rating/                 # 评价云函数
```

---

## 八、关键交互流程

### 8.1 首次使用流程
```
打开小程序 → 静默登录（自动获取 openId）
    → 首页地图展示附近搭子标记点
    → 引导完善资料（昵称、头像、球龄、水平）
```

### 8.2 约球核心流程
```
用户 A 发起约球（选球房 + 时间 + 人数）
    → 附近用户看到约球卡片
    → 用户 B 查看详情 → 留言"我想去！"
    → A 回复留言 → B 点击"报名"
    → 双方互见微信号 → 加微信约细节
    → 打完球 → 互相评价
```

### 8.3 搜索搭子流程
```
首页地图 → 点击搭子头像 → 查看 TA 的资料/评价
    → 查看 TA 发起的约球 → 报名/留言
```

---

## 九、安全与隐私

| 项目 | 措施 |
|------|------|
| 微信号保护 | 仅报名同一约球后双方互见；未报名者不可见 |
| 位置隐私 | 只显示模糊距离（如"1.2km"），不暴露精确坐标 |
| 内容安全 | 留言内容调用微信内容安全 API `msgSecCheck` 过滤 |
| 图片安全 | 上传头像/图片调用 `imgSecCheck` |
| 数据权限 | 云数据库安全规则：用户只能读写自己的数据 |
| 防刷 | 云函数限流：同一用户每分钟最多创建 5 条约球 |

---

## 十、开发计划

| 阶段 | 周期 | 任务 | 交付物 |
|------|------|------|--------|
| P1 基础搭建 | 3天 | 项目初始化、登录、个人资料 | 可登录、可编辑资料 |
| P2 约球核心 | 4天 | 发起约球、约球列表、约球详情、报名 | 完整约球流程 |
| P3 LBS 搜索 | 3天 | 附近搭子、附近约球、地图展示 | 地图搜索可用 |
| P4 留言互动 | 2天 | 约球留言、订阅消息通知 | 留言沟通闭环 |
| P5 评价体系 | 2天 | 互评、信誉分、评价展示 | 评价功能完整 |
| P6 UI 打磨 | 2天 | 视觉优化、空状态、加载态、动效 | 可上架品质 |
| P7 测试上架 | 2天 | 测试、修 bug、提交审核 | 小程序上架 |

**总计约 18 天**

---

## 十一、成本估算

| 项目 | 金额 | 频率 |
|------|------|------|
| 个人认证 | 30 元 | 一次性 |
| 云开发基础版 | 0 元 | 免费额度（50万次/月调用 + 5GB存储） |
| 域名 | 0 元 | 云开发不需要 |
| 服务器 | 0 元 | 云开发不需要 |
| **合计** | **30 元** | |

---

## 十二、后续扩展规划

1. **流量主开通**（UV >= 1000）→ 接入广告
2. **企业认证升级**（300元）→ 解锁即时聊天、微信支付
3. **球房入驻**→ B端收入
4. **多球类扩展**→ 羽毛球、乒乓球、网球
5. **赛事系统**→ 线下赛事组织
