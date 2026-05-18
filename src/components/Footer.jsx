import { Link } from 'react-router-dom'

const footerLink =
  'text-sm text-slate-400 transition hover:text-lime-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 rounded-sm'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative border-t border-white/10 bg-slate-950/90">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <p className="font-display text-3xl tracking-wide text-white">ACME FC</p>
          <p className="text-sm leading-relaxed text-slate-400">
            Đội phong trào chơi fair-play, tập luyện đều và gắn kết cộng đồng qua bóng đá.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Khám phá
          </p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link className={footerLink} to="/">
                Trang chủ
              </Link>
            </li>
            <li>
              <Link className={footerLink} to="/rules">
                Quy chế & nội quy
              </Link>
            </li>
            <li>
              <Link className={footerLink} to="/members">
                Đội hình
              </Link>
            </li>
            <li>
              <Link className={footerLink} to="/media">
                Hình ảnh & video
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Tài khoản
          </p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link className={footerLink} to="/login">
                Đăng nhập
              </Link>
            </li>
            <li>
              <Link className={footerLink} to="/register">
                Đăng ký thành viên
              </Link>
            </li>
            <li>
              <Link className={footerLink} to="/forbidden">
                Trang cấm (demo)
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Liên hệ
          </p>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li>Sân tập: Khu thể thao ACME</li>
            <li>
              Email:{' '}
              <a className={footerLink} href="mailto:contact@acmefc.local">
                contact@acmefc.local
              </a>
            </li>
            <li className="flex flex-wrap gap-3 pt-2">
              <a
                href="#"
                className="rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-slate-300 transition hover:border-lime-400/50 hover:text-lime-300"
              >
                Facebook
              </a>
              <a
                href="#"
                className="rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-slate-300 transition hover:border-lime-400/50 hover:text-lime-300"
              >
                YouTube
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4">
        <p className="text-center text-xs text-slate-500">
          © {year} ACME FC. Giao diện demo — chưa kết nối API.
        </p>
      </div>
    </footer>
  )
}
