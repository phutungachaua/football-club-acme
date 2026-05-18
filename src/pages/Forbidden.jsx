import { Link } from 'react-router-dom'

export default function Forbidden() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-10 text-center">
      <span className="font-display text-8xl leading-none text-lime-400/90 drop-shadow-[0_0_40px_rgba(163,230,53,0.35)]">
        403
      </span>
      <h1 className="mt-4 font-display text-3xl tracking-wide text-white sm:text-4xl">
        Không có quyền truy cập
      </h1>
      <p className="mt-3 text-slate-400">
        Trang minh họa cho lỗi cấm. Khi tích hợp xác thực, bạn có thể chuyển hướng
        người dùng không đủ quyền tới đây.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-lime-300"
        >
          Về trang chủ
        </Link>
        <Link
          to="/login"
          className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5"
        >
          Đăng nhập
        </Link>
      </div>
    </div>
  )
}
