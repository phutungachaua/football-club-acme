import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth.js'
import { getApiErrorMessage } from '../services/api.js'
import * as memberService from '../services/memberService.js'

const LIMIT = 10

const POSITION_OPTIONS = [
  'Tất cả',
  'Thủ môn',
  'Hậu vệ trái',
  'Hậu vệ phải',
  'Thòng',
  'Tiền vệ',
  'Tiền đạo'
]

function Spinner({ className = 'h-4 w-4' }) {
  return (
    <span
      className={`${className} inline-block animate-spin rounded-full border-2 border-current border-r-transparent align-[-0.125em]`}
      aria-hidden
    />
  )
}

function parsePositions(position) {
  return Array.isArray(position) ? position : [position].filter(Boolean)
}

function formatBirthDateVN(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function normalizeMember(member) {
  return {
    ...member,
    _id: member._id || member.id,
    avatarUrl: member.avatarUrl || member.avatar,
    birthday: member.birthday || member.birthDate,
    position: parsePositions(member.position),
  }
}

function MemberSkeletonGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <li key={index} className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70">
          <div className="aspect-[5/4] animate-pulse bg-white/[0.06]" />
          <div className="space-y-3 p-5">
            <div className="h-6 w-2/3 animate-pulse rounded bg-white/10" />
            <div className="h-5 w-24 animate-pulse rounded bg-white/10" />
            <div className="h-10 w-full animate-pulse rounded bg-white/10" />
          </div>
        </li>
      ))}
    </ul>
  )
}

function MemberAvatar({ member }) {
  if (member.avatarUrl) {
    return (
      <img
        src={member.avatarUrl}
        alt={`Chân dung ${member.name}`}
        width={320}
        height={320}
        className="relative mx-auto h-full w-[78%] max-w-[220px] object-contain object-bottom transition duration-300 group-hover:scale-[1.03]"
        loading="lazy"
        decoding="async"
      />
    )
  }

  return (
    <div className="relative mx-auto flex h-full w-[78%] max-w-[220px] items-center justify-center">
      <span className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-lime-300 to-emerald-500 font-display text-5xl font-black text-slate-950 shadow-lg shadow-lime-500/20">
        {String(member.name || member.userId?.username || 'U').charAt(0).toUpperCase()}
      </span>
    </div>
  )
}

function MemberCard({ member }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-slate-900/80 to-slate-950/90 shadow-lg shadow-black/20 transition hover:border-lime-400/35 hover:shadow-lime-500/10">
      <div className="relative aspect-[5/4] overflow-hidden bg-slate-900">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'radial-gradient(circle at 30% 0%, rgba(163,230,53,0.25), transparent 55%)',
          }}
          aria-hidden
        />
        <MemberAvatar member={member} />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950 to-transparent"
          aria-hidden
        />
        {member.shirtNumber ? (
          <span className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-black/45 font-display text-2xl tabular-nums text-lime-300 backdrop-blur-md">
            {member.shirtNumber}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 pt-4">
        <h2 className="font-display text-2xl leading-tight tracking-wide text-white sm:text-[1.65rem]">
          {member.name || member.userId?.name || member.userId?.username || 'Thành viên'}
        </h2>

        {member.position.length ? (
          <div className="flex flex-wrap gap-2">
            {member.position.map((position) => (
              <span
                key={position}
                className="w-fit rounded-lg bg-lime-400/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-lime-200 ring-1 ring-lime-400/25"
              >
                {position}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-auto flex items-center gap-2 border-t border-white/5 pt-3 text-sm text-slate-400">
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-lime-300/90"
            aria-hidden
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 11h18" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Ngày sinh
            </p>
            <p className="font-medium tabular-nums text-slate-200">
              {formatBirthDateVN(member.birthday)}
            </p>
          </div>
        </div>
      </div>

      <div className="h-1 w-full bg-gradient-to-r from-lime-400/0 via-lime-400/50 to-emerald-500/0 opacity-0 transition group-hover:opacity-100" />
    </article>
  )
}

function FilterDropdown({ value, open, onToggle, onSelect, dropdownRef }) {
  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-slate-900/70 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
      >
        Bộ lọc
        {value ? (
          <span className="rounded-full bg-lime-400 px-2 py-0.5 text-xs font-black text-slate-950">
            1
          </span>
        ) : null}
        <svg className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open ? (
        <div className="absolute right-0 z-40 mt-2 max-h-80 w-64 overflow-y-auto rounded-2xl border border-white/12 bg-slate-950/98 p-2 shadow-2xl shadow-black/45 backdrop-blur-xl">
          {POSITION_OPTIONS.map((position) => {
            const nextValue = position === 'Tất cả' ? '' : position
            const active = value === nextValue
            return (
              <button
                key={position}
                type="button"
                onClick={() => onSelect(nextValue)}
                className={`block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                  active ? 'bg-lime-400 text-slate-950' : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {position}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

function Pagination({ pagination, onPageChange, loading }) {
  const page = pagination?.page ?? 1
  const totalPages = pagination?.totalPages ?? 1

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-semibold text-slate-300">
        Trang <span className="text-white">{page}</span>/<span className="text-white">{totalPages}</span>
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={loading || !pagination?.hasPrevPage}
          onClick={() => onPageChange(page - 1)}
          className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Trước
        </button>
        <button
          type="button"
          disabled={loading || !pagination?.hasNextPage}
          onClick={() => onPageChange(page + 1)}
          className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Sau
        </button>
      </div>
    </div>
  )
}

function ApprovalModal({ onClose, onChanged }) {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState('')

  async function loadPending() {
    try {
      setLoading(true)
      const data = await memberService.getMembers({
        page: 1,
        limit: 100,
        approvalStatus: 'pending',
      })
      setMembers(data.members.map(normalizeMember))
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể lấy danh sách duyệt.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    async function fetchPending() {
      try {
        const data = await memberService.getMembers({
          page: 1,
          limit: 100,
          approvalStatus: 'pending',
        })
        if (!cancelled) setMembers(data.members.map(normalizeMember))
      } catch (error) {
        if (!cancelled) {
          toast.error(getApiErrorMessage(error, 'Không thể lấy danh sách duyệt.'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchPending()

    return () => {
      cancelled = true
    }
  }, [])

  async function handleAction(member, type) {
    try {
      setActionId(`${type}:${member._id}`)
      const data =
        type === 'approve'
          ? await memberService.approveMember(member._id)
          : await memberService.rejectMember(member._id)
      toast.success(data.message || (type === 'approve' ? 'Duyệt thành viên thành công' : 'Từ chối thành viên thành công'))
      await loadPending()
      await onChanged()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật trạng thái duyệt.'))
    } finally {
      setActionId('')
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-slate-950/85 px-4 py-6 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-white/12 bg-slate-950 shadow-2xl shadow-black/50 mt-30">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-lime-300">Admin</p>
            <h2 className="mt-1 font-display text-2xl tracking-wide text-white">Danh sách duyệt</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Đóng
          </button>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-slate-300">
              <Spinner />
              Đang tải danh sách duyệt...
            </div>
          ) : members.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/45 px-6 py-14 text-center text-slate-400">
              Không có hồ sơ thành viên chờ duyệt.
            </div>
          ) : (
            <div className="grid gap-4">
              {members.map((member) => (
                <article
                  key={member._id}
                  className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-lg shadow-black/20"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex gap-4">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name}
                          className="h-20 w-20 rounded-2xl object-cover"
                        />
                      ) : (
                        <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-lime-400 font-display text-3xl font-black text-slate-950">
                          {String(member.name || 'U').charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div>
                        <h3 className="font-display text-2xl tracking-wide text-white">{member.name}</h3>
                        <p className="mt-1 font-mono text-sm text-lime-200/80">
                          @{member.userId?.username || 'user'}
                        </p>
                        <p className="mt-2 text-sm text-slate-400">
                          Ngày sinh: {formatBirthDateVN(member.birthday)}
                        </p>
                        <p className="text-sm text-slate-400">
                          Số áo: {member.shirtNumber || '-'}
                        </p>
                        {member.description ? (
                          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{member.description}</p>
                        ) : null}
                        {member.position.length ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {member.position.map((position) => (
                              <span
                                key={position}
                                className="rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1 text-xs font-bold text-lime-100"
                              >
                                {position}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={Boolean(actionId)}
                        onClick={() => handleAction(member, 'approve')}
                        className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {actionId === `approve:${member._id}` ? <Spinner /> : null}
                        Duyệt
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(actionId)}
                        onClick={() => handleAction(member, 'reject')}
                        className="inline-flex items-center gap-2 rounded-xl border border-rose-300/25 bg-rose-500/10 px-4 py-2 text-sm font-bold text-rose-100 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {actionId === `reject:${member._id}` ? <Spinner /> : null}
                        Từ chối
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Members() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [members, setMembers] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [position, setPosition] = useState('')
  const [page, setPage] = useState(1)
  const [filterOpen, setFilterOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  const [approvalOpen, setApprovalOpen] = useState(false)
  const filterRef = useRef(null)

  async function loadMembers(nextPage = page, options = {}) {
    try {
      setLoading(true)
      const data = await memberService.getMembers({
        page: nextPage,
        limit: LIMIT,
        keyword: options.keyword ?? debouncedKeyword,
        position: options.position ?? position,
      })
      setMembers(data.members.map(normalizeMember))
      setPagination(data.pagination)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể lấy danh sách thành viên.'))
    } finally {
      setLoading(false)
    }
  }

  async function loadPendingCount() {
    if (!isAdmin) return
    try {
      const data = await memberService.getMembers({
        page: 1,
        limit: 100,
        approvalStatus: 'pending',
      })
      setPendingCount(data.pagination?.total ?? data.members.length)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể lấy số lượng chờ duyệt.'))
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true)
      setPage(1)
      setDebouncedKeyword(keyword.trim())
    }, 300)
    return () => window.clearTimeout(timer)
  }, [keyword])

  useEffect(() => {
    let cancelled = false

    async function fetchMembers() {
      try {
        const data = await memberService.getMembers({
          page,
          limit: LIMIT,
          keyword: debouncedKeyword,
          position,
        })
        if (!cancelled) {
          setMembers(data.members.map(normalizeMember))
          setPagination(data.pagination)
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(getApiErrorMessage(error, 'Không thể lấy danh sách thành viên.'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchMembers()

    return () => {
      cancelled = true
    }
  }, [page, debouncedKeyword, position])

  useEffect(() => {
    if (!isAdmin) return undefined
    let cancelled = false

    async function fetchPendingCount() {
      try {
        const data = await memberService.getMembers({
          page: 1,
          limit: 100,
          approvalStatus: 'pending',
        })
        if (!cancelled) setPendingCount(data.pagination?.total ?? data.members.length)
      } catch (error) {
        if (!cancelled) {
          toast.error(getApiErrorMessage(error, 'Không thể lấy số lượng chờ duyệt.'))
        }
      }
    }

    fetchPendingCount()

    return () => {
      cancelled = true
    }
  }, [isAdmin])

  useEffect(() => {
    if (!filterOpen) return undefined

    function handleClickOutside(event) {
      if (!filterRef.current?.contains(event.target)) {
        setFilterOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [filterOpen])

  function handleFilterSelect(nextPosition) {
    setLoading(true)
    setPosition(nextPosition)
    setPage(1)
    setFilterOpen(false)
  }

  function handlePageChange(nextPage) {
    setLoading(true)
    setPage(nextPage)
  }

  async function reloadAll() {
    await Promise.all([loadMembers(page), loadPendingCount()])
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-300">
            Đội hình
          </p>
          <h1 className="font-display text-4xl tracking-wide text-white sm:text-5xl">
            Thành viên
          </h1>
          <p className="text-slate-400">
            Danh sách thành viên đã được duyệt, tìm kiếm theo tên và lọc theo vị trí thi đấu.
          </p>
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => setApprovalOpen(true)}
            className="relative w-fit rounded-xl border border-lime-300/30 bg-lime-300/10 px-4 py-2.5 text-sm font-bold text-lime-100 transition hover:bg-lime-300/20"
          >
            Danh sách duyệt
            {pendingCount > 0 ? (
              <span className="absolute -right-2 -top-2 min-w-6 rounded-full bg-rose-500 px-2 py-0.5 text-center text-xs font-black text-white">
                {pendingCount}
              </span>
            ) : null}
          </button>
        ) : null}
      </header>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm font-medium text-slate-400">
          Tổng <span className="tabular-nums text-white">{pagination?.total ?? members.length}</span> thành viên
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block">
            <span className="sr-only">Tìm kiếm thành viên</span>
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Tìm kiếm thành viên..."
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-lime-300/70 focus:ring-4 focus:ring-lime-300/10 sm:w-80"
            />
          </label>
          <FilterDropdown
            value={position}
            open={filterOpen}
            dropdownRef={filterRef}
            onToggle={() => setFilterOpen((value) => !value)}
            onSelect={handleFilterSelect}
          />
        </div>
      </div>

      {loading ? (
        <MemberSkeletonGrid />
      ) : members.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/15 bg-slate-900/40 px-6 py-12 text-center text-slate-400">
          Không có thành viên phù hợp.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {members.map((member) => (
            <li key={member._id}>
              <MemberCard member={member} />
            </li>
          ))}
        </ul>
      )}

      <Pagination pagination={pagination} loading={loading} onPageChange={handlePageChange} />

      {approvalOpen ? (
        <ApprovalModal
          onClose={() => setApprovalOpen(false)}
          onChanged={reloadAll}
        />
      ) : null}
    </div>
  )
}
