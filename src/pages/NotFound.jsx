import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
      <span className="font-display text-8xl leading-none text-slate-600">404</span>
      <h1 className="mt-4 font-display text-3xl tracking-wide text-white sm:text-4xl">
        Trang không tồn tại
      </h1>
      <p className="mt-3 text-slate-400">
        Đường dẫn không khớp với bất kỳ route nào. Kiểm tra URL hoặc quay lại trang
        chủ.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-xl bg-white/10 px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
      >
        Về trang chủ
      </Link>
    </div>
  )
}
