import request from '../utils/request'

/**
 * 用户登录（微信小程序）
 * @param {Object} data - 登录参数
 * @param {string} data.code - 微信授权码
 * @param {string} data.nickname - 昵称（可选）
 * @param {string} data.avatar - 头像（可选）
 * @returns {Promise}
 */
export function userLogin(data) {
  return request({
    url: '/user/login',
    method: 'post',
    data
  })
}

/**
 * 获取当前用户信息
 * @returns {Promise}
 */
export function getUserInfo() {
  return request({
    url: '/user/info',
    method: 'get'
  })
}

/**
 * 更新用户信息
 * @param {Object} data - 更新参数
 * @param {string} data.nickname - 昵称（可选）
 * @param {string} data.avatar - 头像（可选）
 * @param {string} data.mobile - 手机号（可选）
 * @returns {Promise}
 */
export function updateUserInfo(data) {
  return request({
    url: '/user/update',
    method: 'post',
    data
  })
}

/**
 * 学生认证
 * @param {Object} data - 认证参数
 * @param {string} data.realName - 真实姓名
 * @param {string} data.studentId - 学号
 * @returns {Promise}
 */
export function verifyStudent(data) {
  return request({
    url: '/user/verify',
    method: 'post',
    data
  })
}

// ===================== 管理员用户管理接口 =====================

/**
 * 分页查询用户列表（管理员）
 * @param {Object} params - 查询参数
 * @param {number} params.current - 当前页码
 * @param {number} params.size - 每页数量
 * @param {string} params.keyword - 搜索关键词（可选）
 * @param {boolean} params.status - 用户状态（可选）
 * @param {boolean} params.isRunner - 是否跑腿员（可选）
 * @returns {Promise}
 */
export function getAdminUserList(params) {
  return request({
    url: '/admin/user/list',
    method: 'get',
    params
  })
}

/**
 * 获取用户详情（管理员）
 * @param {number} id - 用户ID
 * @returns {Promise}
 */
export function getAdminUserDetail(id) {
  return request({
    url: `/admin/user/detail/${id}`,
    method: 'get'
  })
}
