import { useAuth } from './useAuth.js'

/** @deprecated Dùng useAuth() — giữ để Navbar không đổi import. */
export function useAuthSession() {
  const { user, isAuthenticated } = useAuth()
  if (!isAuthenticated || !user) return null
  return user
}
