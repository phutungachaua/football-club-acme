import { useCallback, useEffect, useMemo, useState } from 'react'
import { STORAGE_ACCESS_TOKEN, STORAGE_USER } from '../constants/auth.js'
import { clearAuthStorage, getApiErrorMessage, setUnauthorizedHandler } from '../services/api.js'
import * as authService from '../services/authService.js'
import { AuthContext } from './auth-context.js'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_USER)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function persistAuth(accessToken, user) {
  localStorage.setItem(STORAGE_ACCESS_TOKEN, accessToken)
  localStorage.setItem(STORAGE_USER, JSON.stringify(user))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredUser())
  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem(STORAGE_ACCESS_TOKEN) || null,
  )
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(STORAGE_ACCESS_TOKEN)))

  const clearSession = useCallback(() => {
    clearAuthStorage()
    setAccessToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAccessToken(null)
      setUser(null)
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem(STORAGE_ACCESS_TOKEN)
    if (!token) {
      setLoading(false)
      return null
    }

    try {
      const data = await authService.getMe()
      setUser(data.user)
      setAccessToken(token)
      localStorage.setItem(STORAGE_USER, JSON.stringify(data.user))
      return data.user
    } catch {
      clearSession()
      return null
    } finally {
      setLoading(false)
    }
  }, [clearSession])

  useEffect(() => {
    const token = localStorage.getItem(STORAGE_ACCESS_TOKEN)
    if (!token) return undefined

    let cancelled = false

    authService
      .getMe()
      .then((data) => {
        if (cancelled) return
        setUser(data.user)
        setAccessToken(token)
        localStorage.setItem(STORAGE_USER, JSON.stringify(data.user))
      })
      .catch(() => {
        if (cancelled) return
        clearAuthStorage()
        setAccessToken(null)
        setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (username, password) => {
    try {
      const data = await authService.login({ username, password })
      persistAuth(data.accessToken, data.user)
      setAccessToken(data.accessToken)
      setUser(data.user)
      return { ok: true, message: data.message }
    } catch (error) {
      return {
        ok: false,
        message: getApiErrorMessage(error, 'Đăng nhập thất bại.'),
      }
    }
  }, [])

  const register = useCallback(async ({ name, username, password, role = 'member' }) => {
    try {
      const data = await authService.register({ name, username, password, role })
      return { ok: true, message: data.message ?? 'Đăng ký tài khoản thành công' }
    } catch (error) {
      return {
        ok: false,
        message: getApiErrorMessage(error, 'Đăng ký thất bại.'),
      }
    }
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser)
    localStorage.setItem(STORAGE_USER, JSON.stringify(nextUser))
  }, [])

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      loading,
      login,
      register,
      logout,
      fetchMe,
      updateUser,
    }),
    [user, accessToken, loading, login, register, logout, fetchMe, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
