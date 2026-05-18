/** Mock auth — localStorage, không gọi API. */

export const AUTH_CHANGED_EVENT = 'acme-auth-changed'

const KEY_SESSION = 'acme_demo_session'
const KEY_REGISTRY = 'acme_demo_users'

/** Tài khoản demo (hiển thị gợi ý trên trang Login). */
export const MOCK_DEMO_USERNAME = 'acme_demo'
export const MOCK_DEMO_PASSWORD = 'acme123456'

/** Đăng ký + kiểm tra định dạng tên đăng nhập (mock). */
export const USERNAME_PATTERN = /^[a-zA-Z0-9._]{3,24}$/

export function notifyAuthChanged() {
  window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT))
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function getSession() {
  return readJson(KEY_SESSION, null)
}

export function clearSession() {
  localStorage.removeItem(KEY_SESSION)
}

function getRegistryUsers() {
  const list = readJson(KEY_REGISTRY, [])
  return Array.isArray(list) ? list : []
}

/** Chuẩn hóa username đăng nhập (chữ thường, không khoảng trắng). */
function normalizeUsername(value) {
  return String(value).trim().toLowerCase()
}

/** Hỗ trợ bản ghi cũ chỉ có `email` (trước khi đổi sang username). */
function registryLoginId(user) {
  return normalizeUsername(user.username ?? user.email ?? '')
}

/**
 * @returns {{ ok: true, user: { username: string, name: string } } | { ok: false, message: string }}
 */
export function mockLogin(username, password) {
  const normalized = normalizeUsername(username)
  const pass = String(password)

  if (!normalized || !pass) {
    return { ok: false, message: 'Vui lòng nhập tên đăng nhập và mật khẩu.' }
  }

  if (normalized === MOCK_DEMO_USERNAME.toLowerCase() && pass === MOCK_DEMO_PASSWORD) {
    const user = { username: MOCK_DEMO_USERNAME, name: 'Đội viên Demo' }
    localStorage.setItem(KEY_SESSION, JSON.stringify({ ...user, mock: true }))
    notifyAuthChanged()
    return { ok: true, user }
  }

  const users = getRegistryUsers()
  const found = users.find((u) => registryLoginId(u) === normalized && u.password === pass)
  if (found) {
    const usernameResolved = found.username ?? found.email
    const user = { username: usernameResolved, name: found.name }
    localStorage.setItem(KEY_SESSION, JSON.stringify({ ...user, mock: true }))
    notifyAuthChanged()
    return { ok: true, user }
  }

  return { ok: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' }
}

export function mockLogout() {
  clearSession()
  notifyAuthChanged()
}

/**
 * @returns {{ ok: true } | { ok: false, message: string }}
 */
export function mockRegister({ name, username, password }) {
  const normalizedUsername = normalizeUsername(username)
  const trimmedName = String(name).trim()
  const pass = String(password)

  if (!trimmedName) return { ok: false, message: 'Vui lòng nhập họ tên.' }
  if (!normalizedUsername) return { ok: false, message: 'Vui lòng nhập tên đăng nhập.' }
  if (!USERNAME_PATTERN.test(normalizedUsername)) {
    return {
      ok: false,
      message: 'Tên đăng nhập 3–24 ký tự, chỉ chữ, số, dấu chấm và gạch dưới.',
    }
  }
  if (pass.length < 8) return { ok: false, message: 'Mật khẩu tối thiểu 8 ký tự.' }

  const users = getRegistryUsers()
  if (users.some((u) => registryLoginId(u) === normalizedUsername)) {
    return { ok: false, message: 'Tên đăng nhập này đã được dùng (demo).' }
  }

  if (normalizedUsername === MOCK_DEMO_USERNAME.toLowerCase()) {
    return { ok: false, message: 'Tên này dành cho tài khoản demo — hãy chọn tên khác.' }
  }

  users.push({
    name: trimmedName,
    username: normalizedUsername,
    password: pass,
  })
  localStorage.setItem(KEY_REGISTRY, JSON.stringify(users))
  return { ok: true }
}
