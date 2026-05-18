import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthPageShell from '../components/auth/AuthPageShell.jsx'
import FormField from '../components/auth/FormField.jsx'
import { MOCK_DEMO_PASSWORD, MOCK_DEMO_USERNAME } from '../constants/auth.js'
import { useAuth } from '../hooks/useAuth.js'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const result = await login(username, password)
    setSubmitting(false)
    if (result.ok) {
      navigate('/', { replace: true })
      return
    }
    setError(result.message)
  }

  function fillDemo() {
    setUsername(MOCK_DEMO_USERNAME)
    setPassword(MOCK_DEMO_PASSWORD)
    setError('')
  }

  return (
    <AuthPageShell
      eyebrow="Tài khoản"
      title="Đăng nhập"
      subtitle="Mock — không gọi API. Dùng tài khoản demo hoặc tài khoản đã đăng ký trên máy bạn."
      footerLink={
        <p className="mt-6 text-center text-sm text-slate-400 lg:text-left">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-semibold text-lime-300 hover:text-lime-200">
            Đăng ký
          </Link>
        </p>
      }
    >
      <div className="mb-6 rounded-2xl border border-lime-400/20 bg-lime-400/5 p-4 sm:p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-lime-200">Tài khoản demo</p>
        <p className="mt-2 font-mono text-sm text-slate-200">
          <span className="text-slate-400">Username:</span> {MOCK_DEMO_USERNAME}
        </p>
        <p className="mt-1 font-mono text-sm text-slate-200">
          <span className="text-slate-400">Mật khẩu:</span> {MOCK_DEMO_PASSWORD}
        </p>
        <button
          type="button"
          onClick={fillDemo}
          className="mt-3 text-sm font-semibold text-lime-300 underline-offset-2 hover:text-lime-200 hover:underline"
        >
          Điền nhanh vào form
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-xl shadow-black/25 backdrop-blur-sm sm:p-8"
        noValidate
      >
        {error && (
          <div
            className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            role="alert"
          >
            {error}
          </div>
        )}

        <FormField
          id="login-username"
          label="Tên đăng nhập"
          type="text"
          value={username}
          onChange={setUsername}
          autoComplete="username"
          placeholder="admin"
          hint="Chữ thường sau khi lưu; có thể gõ hoa thường khi đăng nhập."
          disabled={submitting}
        />

        <FormField
          id="login-password"
          label="Mật khẩu"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder="••••••••"
          disabled={submitting}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-400">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="rounded border-white/25 bg-slate-950 text-lime-400 focus:ring-lime-400/40"
            />
            Ghi nhớ đăng nhập (mock)
          </label>
          <span className="text-slate-500">Quên mật khẩu — sau</span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-lime-500/25 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950"
                aria-hidden
              />
              Đang đăng nhập…
            </>
          ) : (
            'Đăng nhập'
          )}
        </button>
      </form>
    </AuthPageShell>
  )
}
