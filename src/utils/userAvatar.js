export function getUserInitial(user) {
  const source = String(user?.name || user?.username || 'U').trim()
  return (source.charAt(0) || 'U').toUpperCase()
}

export function hasUserAvatar(user) {
  return Boolean(String(user?.avatar || '').trim())
}
