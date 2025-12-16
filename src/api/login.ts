import request from '../utils/request'

// 账号密码登录
export interface LoginByPasswordParams {
  username: string
  password: string
}

// 手机验证码登录
export interface LoginBySmsParams {
  phone: string
  code: string
}

// 发送验证码
export interface SendSmsParams {
  phone: string
}

// 登录响应
export interface LoginResponse {
  code: number
  message: string
  data: {
    token: string
    userInfo: {
      id: string
      username: string
      phone?: string
      avatar?: string
      email?: string
    }
  }
}

// 账号密码登录
export const loginByPassword = (params: LoginByPasswordParams) => {
  return request.post<LoginResponse>('/live/api/login', {
    type: 'password',
    ...params,
  })
}

// 手机验证码登录
export const loginBySms = (params: LoginBySmsParams) => {
  return request.post<LoginResponse>('/live/api/login', {
    type: 'sms',
    ...params,
  })
}

// 发送验证码
export const sendSmsCode = (params: SendSmsParams) => {
  return request.post<{ code: number; message: string; data?: any }>('/live/api/send-sms', params)
}
