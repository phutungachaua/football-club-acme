import { useCallback, useEffect, useRef, useState } from 'react'

const AUTO_MS = 5500

export default function HomeImageSlider({ slides, className = '' }) {
  const [index, setIndex] = useState(0)
  const touchStartX = useRef(null)
  const timerRef = useRef(null)

  const count = slides.length
  const safeIndex = count ? ((index % count) + count) % count : 0

  const go = useCallback(
    (dir) => {
      if (!count) return
      setIndex((i) => (i + dir + count) % count)
    },
    [count],
  )

  const goTo = useCallback(
    (i) => {
      if (!count) return
      setIndex(i)
    },
    [count],
  )

  useEffect(() => {
    if (!count) return undefined
    timerRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % count)
    }, AUTO_MS)
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [count])

  const pause = () => {
    if (timerRef.current) window.clearInterval(timerRef.current)
  }

  const resume = () => {
    if (!count) return
    pause()
    timerRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % count)
    }, AUTO_MS)
  }

  const onTouchStart = (e) => {
    pause()
    touchStartX.current = e.changedTouches[0].screenX
  }

  const onTouchEnd = (e) => {
    const start = touchStartX.current
    touchStartX.current = null
    const end = e.changedTouches[0].screenX
    if (start == null) {
      resume()
      return
    }
    const dx = end - start
    if (dx > 56) go(-1)
    else if (dx < -56) go(1)
    resume()
  }

  if (!count) {
    return (
      <div
        className={`rounded-3xl border border-dashed border-white/20 bg-slate-900/40 p-10 text-center text-sm text-slate-500 ${className}`}
      >
        Chưa có ảnh cho slider.
      </div>
    )
  }

  const current = slides[safeIndex]

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/40 ${className}`}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocusCapture={pause}
      onBlurCapture={resume}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="relative aspect-[21/10] min-h-[200px] sm:aspect-[21/9] sm:min-h-[280px]">
        {slides.map((slide, i) => (
          <img
            key={slide.id}
            src={slide.src}
            alt={slide.alt}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
              i === safeIndex ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden={i !== safeIndex}
          />
        ))}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-slate-950/35"
          aria-hidden
        />

        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-2 sm:px-4">
          <button
            type="button"
            onClick={() => {
              pause()
              go(-1)
              resume()
            }}
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white backdrop-blur transition hover:bg-black/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 sm:h-12 sm:w-12"
            aria-label="Ảnh trước"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 sm:px-4">
          <button
            type="button"
            onClick={() => {
              pause()
              go(1)
              resume()
            }}
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white backdrop-blur transition hover:bg-black/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 sm:h-12 sm:w-12"
            aria-label="Ảnh sau"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-white/10 bg-slate-950/95 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-5">
        <p
          className="max-w-2xl flex-1 text-pretty text-sm font-medium leading-relaxed text-slate-200 sm:text-base"
          aria-live="polite"
        >
          {current.caption}
        </p>
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 sm:justify-end">
          <span className="text-xs font-semibold uppercase tracking-wider text-lime-200/90">
            {safeIndex + 1} / {count}
          </span>
          <div className="flex gap-2" role="tablist" aria-label="Chọn ảnh">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={i === safeIndex}
                aria-label={`Ảnh ${i + 1}`}
                onClick={() => {
                  pause()
                  goTo(i)
                  resume()
                }}
                className={`h-2 rounded-full transition-all ${
                  i === safeIndex ? 'w-8 bg-lime-400' : 'w-2 bg-white/35 hover:bg-white/55'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
