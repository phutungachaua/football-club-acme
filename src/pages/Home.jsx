import { Link } from 'react-router-dom'
import HomeImageSlider from '../components/home/HomeImageSlider.jsx'
import {
  homeBanner,
  homeIntro,
  homeSliderImages,
  homeStats,
  homeTeamSpirit,
} from '../data/homeMock.js'

export default function Home() {
  return (
    <div className="space-y-12 sm:space-y-16 lg:space-y-20">
      {/* Banner lớn */}
      <section className="relative isolate min-h-[min(88svh,920px)] overflow-hidden rounded-[1.75rem] border border-white/10 shadow-2xl shadow-black/50 sm:rounded-[2rem]">
        <div
          className="absolute inset-0 scale-105 bg-cover bg-center"
          style={{ backgroundImage: `url(${homeBanner.backgroundImage})` }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-slate-950/55" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-950/80 to-emerald-950/35" aria-hidden />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(163,230,53,0.18),transparent_55%)]" aria-hidden />

        <div className="relative z-10 flex min-h-[min(88svh,920px)] flex-col justify-end px-5 pb-10 pt-24 sm:px-10 sm:pb-14 sm:pt-28 lg:px-14 lg:pb-16">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-6">
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-lime-400/35 bg-lime-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-lime-100 sm:text-xs">
                {homeBanner.eyebrow}
              </p>
              <div>
                <h1 className="font-display text-6xl leading-[0.95] tracking-[0.02em] text-white sm:text-7xl lg:text-8xl">
                  {homeBanner.title}
                </h1>
                <p className="mt-3 max-w-2xl font-display text-2xl tracking-wide text-lime-300 sm:text-3xl lg:text-4xl">
                  {homeBanner.highlight}
                </p>
              </div>
              <p className="max-w-2xl text-pretty text-base leading-relaxed text-slate-200 sm:text-lg">
                {homeBanner.description}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to={homeBanner.primaryCta.to}
                  className="inline-flex items-center justify-center rounded-xl bg-lime-400 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-lime-500/30 transition hover:bg-lime-300"
                >
                  {homeBanner.primaryCta.label}
                </Link>
                <Link
                  to={homeBanner.secondaryCta.to}
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
                >
                  {homeBanner.secondaryCta.label}
                </Link>
              </div>
            </div>

            <aside className="w-full max-w-md shrink-0 rounded-2xl border border-white/15 bg-black/35 p-5 backdrop-blur-md sm:p-6 lg:max-w-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-lime-200/90">
                {homeBanner.nextMatch.label}
              </p>
              <p className="mt-2 font-display text-2xl tracking-wide text-white sm:text-3xl">
                {homeBanner.nextMatch.when}
              </p>
              <p className="mt-1 text-sm text-slate-300">{homeBanner.nextMatch.where}</p>
              <p className="mt-3 text-sm font-medium text-emerald-200/95">{homeBanner.nextMatch.versus}</p>
              <Link
                to="/media"
                className="mt-5 inline-flex text-xs font-bold uppercase tracking-wider text-lime-300 transition hover:text-lime-200"
              >
                Xem media đội →
              </Link>
            </aside>
          </div>
        </div>
      </section>

      {/* Slider ảnh */}
      <section className="space-y-4" aria-labelledby="home-slider-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-300">Khoảnh khắc</p>
            <h2
              id="home-slider-heading"
              className="font-display text-3xl tracking-wide text-white sm:text-4xl"
            >
              Sân cỏ &amp; cộng đồng
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            Ảnh minh họa từ mock data — vuốt trên mobile, dùng nút hoặc chấm trên desktop.
          </p>
        </div>
        <HomeImageSlider slides={homeSliderImages} />
      </section>

      {/* Chỉ số nhanh */}
      <section className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {homeStats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-white/10 bg-slate-900/45 px-5 py-6 text-center sm:text-left"
          >
            <p className="font-display text-4xl text-lime-400 sm:text-5xl">{s.value}</p>
            <p className="mt-1 text-sm font-medium text-slate-400">{s.label}</p>
          </div>
        ))}
      </section>

      {/* Giới thiệu */}
      <section
        className="grid gap-10 rounded-3xl border border-white/10 bg-slate-900/35 p-6 sm:gap-12 sm:p-10 lg:grid-cols-2 lg:items-center lg:p-12"
        aria-labelledby="home-intro-heading"
      >
        <div className="order-2 space-y-6 lg:order-1">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-300">
              {homeIntro.eyebrow}
            </p>
            <h2
              id="home-intro-heading"
              className="mt-2 font-display text-3xl leading-tight tracking-wide text-white sm:text-4xl lg:text-5xl"
            >
              {homeIntro.title}
            </h2>
          </div>
          <p className="text-lg font-medium leading-relaxed text-slate-200">{homeIntro.lead}</p>
          {homeIntro.paragraphs.map((paragraph, i) => (
            <p key={`intro-p-${i}`} className="text-sm leading-relaxed text-slate-400 sm:text-base">
              {paragraph}
            </p>
          ))}
          <ul className="grid gap-4 sm:grid-cols-2">
            {homeIntro.highlights.map((h) => (
              <li
                key={h.title}
                className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 sm:p-5"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-lime-300">{h.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{h.text}</p>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/members"
              className="inline-flex rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
            >
              Gặp đội hình
            </Link>
            <Link
              to="/register"
              className="inline-flex text-sm font-semibold text-lime-300 transition hover:text-lime-200"
            >
              Tham gia buổi tập thử →
            </Link>
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <figure className="relative overflow-hidden rounded-2xl border border-white/10 shadow-xl shadow-black/30">
            <img
              src={homeIntro.image}
              alt={homeIntro.imageAlt}
              className="aspect-[4/5] w-full object-cover sm:aspect-[3/4] lg:aspect-auto lg:min-h-[420px]"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 to-transparent px-4 py-5 text-xs text-slate-400">
              Ảnh minh họa — có thể thay bằng album nội bộ.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Tinh thần đội bóng */}
      <section className="space-y-8" aria-labelledby="home-spirit-heading">
        <header className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-300">
            {homeTeamSpirit.eyebrow}
          </p>
          <h2
            id="home-spirit-heading"
            className="font-display text-3xl tracking-wide text-white sm:text-4xl lg:text-5xl"
          >
            {homeTeamSpirit.title}
          </h2>
          <p className="text-base leading-relaxed text-slate-400 sm:text-lg">{homeTeamSpirit.subtitle}</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {homeTeamSpirit.pillars.map((p, pillarIndex) => (
            <article
              key={p.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50 p-6 transition hover:border-lime-400/35"
            >
              <div
                className={
                  'pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br blur-2xl ' +
                  (pillarIndex === 0
                    ? 'from-lime-400/25 to-transparent'
                    : pillarIndex === 1
                      ? 'from-emerald-400/25 to-transparent'
                      : pillarIndex === 2
                        ? 'from-cyan-400/20 to-transparent'
                        : 'from-teal-400/20 to-transparent')
                }
                aria-hidden
              />
              <h3 className="font-display text-2xl tracking-wide text-white">{p.name}</h3>
              <p className="mt-2 text-sm font-semibold text-lime-200/90">{p.summary}</p>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-400">{p.detail}</p>
              <span className="mt-6 h-1 w-10 rounded-full bg-lime-400/80 transition group-hover:w-16" />
            </article>
          ))}
        </div>

        <blockquote className="relative overflow-hidden rounded-3xl border border-lime-400/25 bg-gradient-to-br from-lime-400/10 via-slate-900/80 to-slate-950 p-8 sm:p-10">
          <span
            className="font-display text-7xl leading-none text-lime-400/25 sm:text-8xl"
            aria-hidden
          >
            “
          </span>
          <p className="-mt-4 max-w-3xl font-display text-2xl leading-snug tracking-wide text-white sm:text-3xl">
            {homeTeamSpirit.quote.text}
          </p>
          <footer className="mt-6 text-sm font-medium text-slate-400">— {homeTeamSpirit.quote.author}</footer>
        </blockquote>
      </section>
    </div>
  )
}
