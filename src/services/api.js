import axios from 'axios'
import { STORAGE_ACCESS_TOKEN, STORAGE_USER } from '../constants/auth.js'

export const api = axios.create({
  baseURL: 'https://football-club-acme-be.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

let onUnauthorized = null

/** Gọi từ AuthContext để đồng bộ React state khi 401. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

export function clearAuthStorage() {
  localStorage.removeItem(STORAGE_ACCESS_TOKEN)
  localStorage.removeItem(STORAGE_USER)
}

function isAuthPublicRequest(url = '') {
  return url.includes('/auth/login') || url.includes('/auth/register')
}

function shouldRedirectToLogin() {
  const path = window.location.pathname
  return path !== '/login' && path !== '/register'
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_ACCESS_TOKEN)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url ?? ''

    if (status === 401 && !isAuthPublicRequest(url)) {
      clearAuthStorage()
      onUnauthorized?.()
      if (shouldRedirectToLogin()) {
        window.location.assign('/login')
      }
    }

    return Promise.reject(error)
  },
)

/** Lấy message lỗi từ response backend. */
export function getApiErrorMessage(error, fallback = 'Đã xảy ra lỗi. Vui lòng thử lại.') {
  return error.response?.data?.message ?? error.message ?? fallback
}
