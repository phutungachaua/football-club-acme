import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthPageShell from '../components/auth/AuthPageShell.jsx'
import FormField from '../components/auth/FormField.jsx'
import { USERNAME_PATTERN } from '../constants/auth.js'
import { useAuth } from '../hooks/useAuth.js'

const initialErrors = {
  name: '',
  username: '',
  password: '',
  confirm: '',
  agree: '',
  form: '',
}

export default function Register() {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState(initialErrors)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  function validate() {
    const next = { ...initialErrors }
    if (!name.trim()) next.name = 'Nhập họ tên.'
    const u = username.trim()
    if (!u) next.username = 'Nhập tên đăng nhập.'
    else if (!USERNAME_PATTERN.test(u)) {
      next.username = '3–24 ký tự: chữ, số, dấu chấm, gạch dưới (không khoảng trắng).'
    }
    if (password.length < 8) next.password = 'Tối thiểu 8 ký tự.'
    if (password !== confirm) next.confirm = 'Mật khẩu xác nhận không khớp.'
    if (!agree) next.agree = 'Bạn cần đồng ý điều khoản (demo).'
    setErrors(next)
    return !Object.values(next).some(Boolean)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setErrors(initialErrors)
    setSubmitting(true)
    const result = await register({ name, username, password })
    setSubmitting(false)
    if (!result.ok) {
      setErrors((prev) => ({ ...prev, form: result.message }))
      return
    }
    setSuccessMessage(result.message ?? 'Đăng ký tài khoản thành công')
    setSuccess(true)
  }

  if (success) {
    return (
      <AuthPageShell
        eyebrow="Gia nhập"
        title="Đăng ký thành công"
        subtitle={successMessage}
        footerLink={
          <p className="mt-6 text-center text-sm text-slate-400 lg:text-left">
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl bg-lime-400 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-lime-500/25 transition hover:bg-lime-300"
            >
              Đến trang đăng nhập
            </Link>
          </p>
        }
      >
        <div
          className="rounded-3xl border border-lime-400/25 bg-gradient-to-br from-lime-400/10 to-slate-900/60 p-8 text-center shadow-xl shadow-black/20 sm:p-10 lg:text-left"
          role="status"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-lime-400/20 text-lime-300 ring-1 ring-lime-400/30 lg:mx-0">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="text-lg font-semibold text-white">Chào mừng, {name.trim()}!</p>
          <p className="mt-1 font-mono text-sm text-lime-200/90">@{username.trim().toLowerCase()}</p>
          <p className="mt-2 text-sm text-slate-400">
            Bạn có thể đăng nhập bằng tên đăng nhập và mật khẩu vừa tạo.
          </p>
        </div>
      </AuthPageShell>
    )
  }

  return (
    <AuthPageShell
      eyebrow="Gia nhập"
      title="Đăng ký"
      subtitle="Tạo tài khoản mock — lưu tại localStorage, không gửi server."
      footerLink={
        <p className="mt-6 text-center text-sm text-slate-400 lg:text-left">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-semibold text-lime-300 hover:text-lime-200">
            Đăng nhập
          </Link>
        </p>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-xl shadow-black/25 backdrop-blur-sm sm:p-8"
        noValidate
      >
        {errors.form && (
          <div
            className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            role="alert"
          >
            {errors.form}
          </div>
        )}

        <FormField
          id="register-name"
          label="Họ và tên"
          value={name}
          onChange={setName}
          autoComplete="name"
          placeholder="Nguyễn Văn A"
          error={errors.name}
          disabled={submitting}
        />

        <FormField
          id="register-username"
          label="Tên đăng nhập"
          type="text"
          value={username}
          onChange={setUsername}
          autoComplete="username"
          placeholder="ban_acme"
          hint="3–24 ký tự: chữ, số, . và _ (lưu dạng chữ thường)."
          error={errors.username}
          disabled={submitting}
        />

        <FormField
          id="register-password"
          label="Mật khẩu"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Tối thiểu 8 ký tự"
          hint="Mock: không mã hóa, chỉ để thử luồng đăng ký/đăng nhập."
          error={errors.password}
          disabled={submitting}
        />

        <FormField
          id="register-confirm"
          label="Xác nhận mật khẩu"
          type="password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu"
          error={errors.confirm}
          disabled={submitting}
        />

        <div className="space-y-2">
          <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5 rounded border-white/25 bg-slate-950 text-lime-400 focus:ring-lime-400/40"
            />
            <span>
              Tôi đồng ý với{' '}
              <Link to="/rules" className="font-semibold text-lime-300 hover:text-lime-200">
                quy chế CLB
              </Link>{' '}
              và xác nhận thông tin trung thực (demo).
            </span>
          </label>
          {errors.agree && (
            <p className="text-xs font-medium text-red-400" role="alert">
              {errors.agree}
            </p>
          )}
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
              Đang tạo tài khoản…
            </>
          ) : (
            'Tạo tài khoản'
          )}
        </button>
      </form>
    </AuthPageShell>
  )
}
