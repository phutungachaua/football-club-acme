import { api } from './api.js'

/** Hỗ trợ cả `data` (API docs) và `user` (backend hiện tại). */
export function parseMeUser(responseBody) {
  return responseBody?.data ?? responseBody?.user ?? null
}

/**
 * POST /auth/login
 * @param {{ username: string, password: string }} payload
 */
export async function login(payload) {
  const { data } = await api.post('/auth/login', {
    username: String(payload.username).trim().toLowerCase(),
    password: payload.password,
  })
  return data
}

/**
 * POST /auth/register
 * @param {{ name: string, username: string, password: string, role?: string }} payload
 */
export async function register(payload) {
  const { data } = await api.post('/auth/register', {
    name: String(payload.name).trim(),
    username: String(payload.username).trim().toLowerCase(),
    password: payload.password,
    role: payload.role ?? 'member',
  })
  return data
}

/** GET /auth/me */
export async function getMe() {
  const { data } = await api.get('/auth/me')
  const user = parseMeUser(data)
  if (!user) {
    throw new Error('Phản hồi /auth/me không hợp lệ')
  }
  return { ...data, user }
}
