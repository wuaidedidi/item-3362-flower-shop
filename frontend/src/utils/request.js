import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const recentMessages = new Set()

const showError = (message) => {
  if (!message || recentMessages.has(message)) return
  recentMessages.add(message)
  setTimeout(() => recentMessages.delete(message), 2000)
  toast.error(message)
}

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

request.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code !== 200) {
      showError(res.message)
      const error = new Error(res.message)
      error._isBusinessError = true
      if (res.code === 401) {
        useAuthStore.getState().logout()
        window.location.href = '/login'
      }
      return Promise.reject(error)
    }
    return res
  },
  (error) => {
    if (error._isBusinessError) {
      return Promise.reject(error)
    }
    if (error.response) {
      const status = error.response.status
      const data = error.response.data
      let message = data?.message
      if (!message) {
        switch (status) {
          case 401:
            message = '登录已过期，请重新登录'
            useAuthStore.getState().logout()
            window.location.href = '/login'
            break
          case 403:
            message = '权限不足，无法执行此操作'
            break
          case 404:
            message = '请求的资源不存在'
            break
          default:
            message = '服务器错误，请稍后重试'
        }
      }
      showError(message)
    } else if (error.request) {
      showError('服务器错误，请稍后重试')
    }
    return Promise.reject(error)
  }
)

export default request
