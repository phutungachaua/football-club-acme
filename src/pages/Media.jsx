const items = [
  { title: 'Chiến thắng derby phong trào', tag: 'Ảnh', tone: 'from-lime-500/30 to-slate-900' },
  { title: 'Highlights: pressing tầm trung', tag: 'Video', tone: 'from-emerald-500/30 to-slate-900' },
  { title: 'Buổi tập thứ 4 — series 01', tag: 'Video', tone: 'from-teal-500/25 to-slate-900' },
  { title: 'Fan cam: khán đài ACME', tag: 'Ảnh', tone: 'from-cyan-500/20 to-slate-900' },
  { title: 'Bàn thắng phút 88', tag: 'Clip', tone: 'from-lime-400/25 to-slate-900' },
  { title: 'Đồng phục mùa mới', tag: 'Ảnh', tone: 'from-slate-600/40 to-slate-900' },
]

export default function Media() {
  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-300">
            Thư viện
          </p>
          <h1 className="font-display text-4xl tracking-wide text-white sm:text-5xl">
            Media
          </h1>
          <p className="mt-2 max-w-xl text-slate-400">
            Thẻ placeholder cho album và clip — khi có API sẽ gắn thumbnail thật.
          </p>
        </div>
        <button
          type="button"
          className="self-start rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/5 sm:self-auto"
        >
          Gửi ảnh / clip (demo)
        </button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => (
          <button
            key={m.title}
            type="button"
            className={`group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${m.tone} p-5 text-left transition hover:border-lime-400/40`}
          >
            <span className="absolute right-4 top-4 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-lime-200 ring-1 ring-white/10 backdrop-blur">
              {m.tag}
            </span>
            <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(163,230,53,0.12),transparent_45%)]" />
            <span className="relative font-display text-2xl tracking-wide text-white transition group-hover:text-lime-200">
              {m.title}
            </span>
            <span className="relative mt-1 text-xs text-slate-400">Nhấn để xem (chưa hoạt động)</span>
          </button>
        ))}
      </div>
    </div>
  )
}
