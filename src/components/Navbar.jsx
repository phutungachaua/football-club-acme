import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { getUserInitial, hasUserAvatar } from '../utils/userAvatar.js'

const navClassDesktop =
  'rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-all duration-200 ease-out hover:bg-white/8 hover:text-white hover:-translate-y-px active:translate-y-0'

const navClassDrawer =
  'block w-full rounded-xl px-4 py-3.5 text-base font-medium text-slate-200 transition-all duration-200 ease-out hover:bg-white/10 hover:text-white active:scale-[0.99]'

function UserSessionInfo({ user }) {
  if (!user) return null
  const roleLabel = user.role ? String(user.role) : 'member'

  return (
    <div className="space-y-1 text-center">
      <p className="font-semibold text-slate-100">{user.name || user.username || 'User'}</p>
      <p className="font-mono text-xs text-lime-200/90">@{user.username || 'user'}</p>
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{roleLabel}</p>
    </div>
  )
}

function UserAvatar({ user, expanded, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="menu"
      aria-expanded={expanded}
      className="group inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-gradient-to-br from-lime-300 to-emerald-500 text-base font-black text-slate-950 shadow-lg shadow-lime-500/15 ring-2 ring-transparent transition-all duration-200 ease-out hover:-translate-y-px hover:border-lime-300/70 hover:shadow-lime-500/25 hover:ring-lime-300/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 active:translate-y-0"
    >
      <span className="sr-only">Mở menu tài khoản</span>
      {hasUserAvatar(user) ? (
        <img
          src={String(user.avatar).trim()}
          alt={user.name || user.username || 'User'}
          className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
        />
      ) : (
        getUserInitial(user)
      )}
    </button>
  )
}

function AccountMenu({ onProfile, onLogout }) {
  return (
    <div
      role="menu"
      className="absolute right-0 top-full z-[120] mt-3 w-56 overflow-hidden rounded-2xl border border-white/12 bg-slate-950/96 p-1.5 shadow-2xl shadow-black/45 backdrop-blur-xl"
    >
      <button
        type="button"
        role="menuitem"
        onClick={onProfile}
        className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold text-slate-100 transition hover:bg-white/10 hover:text-lime-200"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-lime-400/12 text-lime-300">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21a8 8 0 0 0-16 0" strokeLinecap="round" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </span>
        Thông tin cá nhân
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={onLogout}
        className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold text-rose-100 transition hover:bg-rose-500/10 hover:text-rose-200"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/12 text-rose-300">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 17l5-5-5-5M15 12H3M21 5v14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        Đăng xuất
      </button>
    </div>
  )
}

function ConfirmLogoutModal({ onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm rounded-2xl border border-white/12 bg-slate-950 p-5 text-center shadow-2xl shadow-black/50"
      >
        <h2 className="text-lg font-bold text-white">Xác nhận đăng xuất</h2>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Bạn có chắc chắn muốn đăng xuất không?
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
          >
            Huỷ
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-lime-500/20 transition hover:bg-lime-300"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

function NavItem({ to, children, end, onNavigate, drawer }) {
  const base = drawer ? navClassDrawer : navClassDesktop
  const activeDrawer =
    'bg-white/10 text-lime-300 shadow-[inset_0_0_0_1px_rgba(163,230,53,0.28)]'
  const activeDesktop =
    'bg-white/10 text-lime-300 shadow-[inset_0_0_0_1px_rgba(163,230,53,0.25)]'

  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `${base} ${isActive ? (drawer ? activeDrawer : activeDesktop) : ''}`
      }
    >
      {children}
    </NavLink>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const accountRef = useRef(null)
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const closeMenu = () => setOpen(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => {
    if (!accountOpen) return undefined

    function onPointerDown(event) {
      if (!accountRef.current?.contains(event.target)) {
        setAccountOpen(false)
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
    }
  }, [accountOpen])

  function handleProfileNavigate() {
    setAccountOpen(false)
    closeMenu()
    navigate('/profile')
  }

  function requestLogout() {
    setAccountOpen(false)
    setConfirmLogout(true)
  }

  function handleLogoutConfirm() {
    logout()
    setConfirmLogout(false)
    closeMenu()
    navigate('/login')
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[100] border-b transition-[background-color,box-shadow,border-color,backdrop-filter] duration-300 ease-out ${
          scrolled
            ? 'border-white/12 bg-slate-950/72 shadow-[0_8px_30px_-8px_rgba(0,0,0,0.55)] backdrop-blur-xl'
            : 'border-white/8 bg-slate-950/58 shadow-none backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={closeMenu}
            className="group flex shrink-0 items-center gap-2.5 rounded-xl transition-transform duration-200 ease-out hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-lime-400 to-emerald-600 text-lg font-bold text-slate-950 shadow-lg shadow-lime-500/30 transition-shadow duration-200 group-hover:shadow-lime-500/45">
              A
            </span>
            <div className="text-left leading-tight">
              <span className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                ACME FC
              </span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500 sm:block">
                Est. 2014
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-0.5 md:flex" aria-label="Điều hướng chính">
            <NavItem to="/" end onNavigate={closeMenu}>
              Trang chủ
            </NavItem>
            <NavItem to="/rules" onNavigate={closeMenu}>
              Quy chế
            </NavItem>
            <NavItem to="/members" onNavigate={closeMenu}>
              Thành viên
            </NavItem>
            <NavItem to="/matches" onNavigate={closeMenu}>
              Trận đấu
            </NavItem>
            <NavItem to="/media" onNavigate={closeMenu}>
              Media
            </NavItem>
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated && user ? (
              <div ref={accountRef} className="relative">
                <UserAvatar
                  user={user}
                  expanded={accountOpen}
                  onClick={() => setAccountOpen((value) => !value)}
                />
                {accountOpen ? (
                  <AccountMenu onProfile={handleProfileNavigate} onLogout={requestLogout} />
                ) : null}
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 transition-all duration-200 ease-out hover:text-white"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="rounded-lg bg-lime-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-md shadow-lime-500/20 transition-all duration-200 ease-out hover:-translate-y-px hover:bg-lime-300 hover:shadow-lg active:translate-y-0"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            <button
              type="button"
              className="inline-flex items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] p-2.5 text-slate-200 transition-all duration-200 ease-out hover:border-white/20 hover:bg-white/10 hover:text-white md:hidden"
              aria-expanded={open}
              aria-controls="mobile-drawer"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="sr-only">{open ? 'Đóng menu' : 'Mở menu'}</span>
              <span className="relative block h-5 w-5" aria-hidden>
                <span
                  className={`absolute left-0 top-1 h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-out ${
                    open ? 'translate-y-1.5 rotate-45' : ''
                  }`}
                />
                <span
                  className={`absolute left-0 top-2.5 h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-out ${
                    open ? 'opacity-0 scale-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`absolute left-0 top-4 h-0.5 w-5 rounded-full bg-current transition-all duration-300 ease-out ${
                    open ? '-translate-y-1.5 -rotate-45' : ''
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-[90] md:hidden ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
        aria-hidden={!open}
      >
        <button
          type="button"
          className={`absolute inset-0 bg-slate-950/55 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
          aria-label="Đóng menu"
          tabIndex={open ? 0 : -1}
          onClick={closeMenu}
        />
        <div
          id="mobile-drawer"
          inert={!open}
          className={`absolute inset-y-0 right-0 flex w-[min(20rem,88vw)] max-w-full flex-col border-l border-white/10 bg-slate-950/92 shadow-[-12px_0_40px_-8px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-transform duration-300 ease-out ${
            open ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-lime-300/90">
              Menu
            </span>
            <button
              type="button"
              onClick={closeMenu}
              className="rounded-lg p-2 text-slate-400 transition-colors duration-200 hover:bg-white/10 hover:text-white"
              aria-label="Đóng"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4" aria-label="Điều hướng mobile">
            <NavItem to="/" end onNavigate={closeMenu} drawer>
              Trang chủ
            </NavItem>
            <NavItem to="/rules" onNavigate={closeMenu} drawer>
              Quy chế
            </NavItem>
            <NavItem to="/members" onNavigate={closeMenu} drawer>
              Thành viên
            </NavItem>
            <NavItem to="/matches" onNavigate={closeMenu} drawer>
              Trận đấu
            </NavItem>
            <NavItem to="/media" onNavigate={closeMenu} drawer>
              Media
            </NavItem>
          </nav>

          <div className="border-t border-white/10 p-4">
            {isAuthenticated && user ? (
              <div className="space-y-3">
                <UserSessionInfo user={user} />
                <button
                  type="button"
                  onClick={handleProfileNavigate}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.05] py-3 text-center text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10"
                >
                  Thông tin cá nhân
                </button>
                <button
                  type="button"
                  onClick={requestLogout}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.05] py-3 text-center text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-xl border border-white/15 py-3 text-center text-sm font-semibold text-white transition-all duration-200 hover:bg-white/8"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="rounded-xl bg-lime-400 py-3 text-center text-sm font-bold text-slate-950 shadow-md shadow-lime-500/20 transition-all duration-200 hover:bg-lime-300"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {confirmLogout ? (
        <ConfirmLogoutModal onCancel={() => setConfirmLogout(false)} onConfirm={handleLogoutConfirm} />
      ) : null}
    </>
  )
}
