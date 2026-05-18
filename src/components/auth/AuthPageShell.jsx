import { Link } from 'react-router-dom'

export default function AuthPageShell({ eyebrow, title, subtitle, children, footerLink }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-stretch lg:gap-12">
      <aside className="relative hidden overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/50 p-8 shadow-2xl shadow-black/40 lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute -right-16 top-0 h-72 w-72 rounded-full bg-lime-400/15 blur-3xl"
          aria-hidden
        />
        <div className="relative space-y-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-lime-300"
          >
            <span aria-hidden>←</span> Về trang chủ
          </Link>
          <p className="font-display text-5xl tracking-wide text-white">ACME FC</p>
          <p className="text-sm leading-relaxed text-slate-400">
            Một tài khoản để theo dõi lịch tập, media và thông báo đội (mock).
          </p>
        </div>
        <blockquote className="relative mt-10 border-l-2 border-lime-400/50 pl-4 text-sm italic text-slate-300 lg:mt-0">
          “Kỷ luật nhỏ mỗi tuần — thành tích lớn cả mùa.”
          <footer className="mt-2 text-xs font-medium not-italic text-slate-500">
            — Ban chủ nhiệm (demo)
          </footer>
        </blockquote>
      </aside>

      <div className="flex flex-col justify-center">
        <Link
          to="/"
          className="mb-4 inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-lime-300 lg:hidden"
        >
          <span aria-hidden>←</span> Trang chủ
        </Link>
        <header className="mb-6 text-center lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-300">{eyebrow}</p>
          <h1 className="mt-2 font-display text-4xl tracking-wide text-white sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-slate-400">{subtitle}</p>}
        </header>

        {children}

        {footerLink}
      </div>
    </div>
  )
}
