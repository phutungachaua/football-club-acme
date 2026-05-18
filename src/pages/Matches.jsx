import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth.js'
import { api, getApiErrorMessage } from '../services/api.js'
import * as matchService from '../services/matchService.js'

const tabs = [
  { id: 'next', label: 'Trận sắp diễn ra' },
  { id: 'past', label: 'Trận đã qua' },
]

const matchTypeOptions = [
  ['internal', 'Nội bộ'],
  ['friendly', 'Giao hữu'],
  ['tournament', 'Giải đấu'],
]

const emptyForm = {
  title: '',
  opponent: '',
  matchDate: '',
  location: '',
  type: 'internal',
  resultStatus: 'not_played',
  homeTeamName: 'FC Á Châu',
  homeTeamLogo: '',
  awayTeamName: '',
  awayTeamLogo: '',
  homeScore: 0,
  awayScore: 0,
  resultNote: '',
  description: '',
  bestPlayers: [],
  images: '',
  videoUrl: '',
  isActive: true,
}

function Spinner({ className = 'h-4 w-4' }) {
  return (
    <span
      className={`${className} inline-block animate-spin rounded-full border-2 border-current border-r-transparent align-[-0.125em]`}
      aria-hidden
    />
  )
}

function parseMembers(responseBody) {
  const candidates = [
    responseBody?.data,
    responseBody?.data?.members,
    responseBody?.data?.users,
    responseBody?.members,
    responseBody?.users,
  ]
  const list = candidates.find(Array.isArray) ?? []

  return list
    .map((member) => ({
      ...member,
      _id: member._id || member.id || member.userId,
      name: member.name || member.fullName || member.username,
      avatarUrl: member.avatarUrl || member.avatar,
      position: member.position || member.positions || [],
    }))
    .filter((member) => member._id && String(member.role || '').toLowerCase() !== 'admin')
}

function parseVoteList(responseBody) {
  const candidates = [
    responseBody?.data,
    responseBody?.data?.votes,
    responseBody?.votes,
    responseBody?.data?.summary,
    responseBody?.summary,
  ]
  return candidates.find(Array.isArray) ?? []
}

function normalizeVoteSummaryItem(item) {
  const member = item.member || item.memberId || item.player || item
  return {
    _id: member._id || member.id || item.memberId,
    name: member.name || item.name || 'Thành viên',
    avatarUrl: member.avatarUrl || member.avatar || item.avatarUrl || '',
    shirtNumber: member.shirtNumber ?? item.shirtNumber,
    position: Array.isArray(member.position) ? member.position : [member.position].filter(Boolean),
    votes: item.votes ?? item.voteCount ?? item.count ?? 0,
  }
}

function normalizeAdminVote(item) {
  return {
    _id: item._id || item.id,
    voter: item.voter || item.voterId || item.user || item.userId,
    member: item.member || item.memberId || item.player,
    createdAt: item.createdAt,
  }
}

function parseVotePayload(responseBody) {
  const payload = responseBody?.data ?? responseBody ?? {}
  const summary = Array.isArray(payload.summary)
    ? payload.summary
    : parseVoteList(responseBody)

  return {
    myVote: payload.myVote ?? null,
    summary: summary.map(normalizeVoteSummaryItem),
    voteStatus: payload.voteStatus,
  }
}

function getVoteMemberId(myVote) {
  if (!myVote) return ''
  const member = myVote.member || myVote.memberId || myVote.player
  if (typeof member === 'string') return member
  return member?._id || member?.id || ''
}

function isNeedVoteBeforeSummaryError(error) {
  const message = getApiErrorMessage(error, '')
  return message.includes('cần bình chọn') || message.includes('binh chon') || message.includes('vote')
}

function formatMatchDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date
    .toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(',', '')
}

function toDateTimeLocal(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return offsetDate.toISOString().slice(0, 16)
}

function statusLabel(status) {
  return status === 'past' ? 'Đã diễn ra' : 'Sắp diễn ra'
}

function resultLabel(status) {
  return status === 'played' ? 'Đã cập nhật kết quả' : 'Chưa cập nhật kết quả'
}

function typeLabel(type) {
  return matchTypeOptions.find(([value]) => value === type)?.[1] || type || 'Trận đấu'
}

function TeamLogo({ src, name }) {
  const initial = String(name || 'FC').trim().charAt(0).toUpperCase() || 'F'

  if (!String(src || '').trim()) {
    return (
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-lime-300/25 bg-gradient-to-br from-lime-300 to-emerald-500 font-display text-2xl font-black text-slate-950 shadow-lg shadow-lime-500/20">
        {initial}
      </div>
    )
  }

  return (
    <img
      src={String(src).trim()}
      alt={name || 'Team logo'}
      className="h-16 w-16 rounded-2xl border border-white/10 bg-white object-cover shadow-lg shadow-black/20"
      loading="lazy"
    />
  )
}

function BestPlayers({ players }) {
  if (!players?.length) return null

  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
        Cầu thủ xuất sắc nhất trận
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {players.map((player) => (
          <div
            key={player._id || player.id || player.name}
            className="flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-lime-100"
          >
            {String(player.avatarUrl || player.avatar || '').trim() ? (
              <img
                src={player.avatarUrl || player.avatar}
                alt={player.name}
                className="h-8 w-8 rounded-full object-cover"
                loading="lazy"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-300 text-xs font-black text-slate-950">
                {String(player.name || 'U').charAt(0).toUpperCase()}
              </span>
            )}
            <span>{player.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function MatchCard({ match, isAdmin, isAuthenticated, onEdit, onDelete, onVote, onAdminVotes }) {
  const homeName = match.homeTeamName || 'FC Á Châu'
  const awayName = match.awayTeamName || match.opponent || 'Đối thủ'
  const isVoteOpen = match.voteStatus === 'open'
  const isVoteClosed = match.voteStatus === 'closed'

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/75 shadow-xl shadow-black/20 transition hover:border-lime-300/30 hover:shadow-lime-500/10">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime-300">
              {typeLabel(match.type)}
            </p>
            <h2 className="mt-2 line-clamp-2 font-display text-2xl tracking-wide text-white">
              {match.title || `${homeName} vs ${awayName}`}
            </h2>
          </div>
          <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-slate-200">
            {statusLabel(match.matchStatus)}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="flex min-w-0 flex-col items-center text-center">
            <TeamLogo src={match.homeTeamLogo} name={homeName} />
            <p className="mt-3 line-clamp-2 text-sm font-bold text-white">{homeName}</p>
          </div>

          <div className="rounded-2xl border border-lime-300/25 bg-slate-950/80 px-4 py-3 text-center shadow-inner shadow-black/30">
            <p className="font-display text-4xl font-black tracking-wide text-lime-300">
              {Number(match.homeScore || 0)} - {Number(match.awayScore || 0)}
            </p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Tỷ số
            </p>
          </div>

          <div className="flex min-w-0 flex-col items-center text-center">
            <TeamLogo src={match.awayTeamLogo} name={awayName} />
            <p className="mt-3 line-clamp-2 text-sm font-bold text-white">{awayName}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
          <div className="rounded-xl bg-white/[0.04] px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Thời gian</p>
            <p className="mt-1 font-semibold text-slate-100">{formatMatchDate(match.matchDate)}</p>
          </div>
          <div className="rounded-xl bg-white/[0.04] px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Địa điểm</p>
            <p className="mt-1 font-semibold text-slate-100">{match.location || '-'}</p>
          </div>
          <div className="rounded-xl bg-white/[0.04] px-4 py-3 sm:col-span-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Kết quả</p>
            <p className="mt-1 font-semibold text-slate-100">{resultLabel(match.resultStatus)}</p>
          </div>
        </div>

        {isVoteClosed ? <BestPlayers players={match.bestPlayers} /> : null}

        {(isAuthenticated && isVoteOpen) || isAdmin ? (
          <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
            {isAuthenticated && isVoteOpen ? (
              <button
                type="button"
                onClick={() => onVote(match)}
                className="rounded-xl bg-lime-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-lime-500/20 transition hover:bg-lime-300"
              >
                Bình chọn cầu thủ xuất sắc
              </button>
            ) : null}
            {isAdmin ? (
              <button
                type="button"
                onClick={() => onAdminVotes(match)}
                className="rounded-xl border border-lime-300/30 bg-lime-300/10 px-4 py-2 text-sm font-semibold text-lime-100 transition hover:bg-lime-300/20"
              >
                Chi tiết bình chọn
              </button>
            ) : null}
            {isAdmin ? (
              <>
            <button
              type="button"
              onClick={() => onEdit(match)}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Sửa
            </button>
            <button
              type="button"
              onClick={() => onDelete(match)}
              className="rounded-xl border border-rose-300/25 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20"
            >
              Xoá
            </button>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  )
}

function VoteSummary({ summary }) {
  if (!summary.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/45 px-5 py-8 text-center text-slate-400">
        Chưa có dữ liệu bình chọn.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-lime-300">Tổng hợp bình chọn</p>
      {summary.map((item) => (
        <div
          key={item._id || item.name}
          className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/70 p-3"
        >
          <div className="flex min-w-0 items-center gap-3">
            {item.avatarUrl ? (
              <img src={item.avatarUrl} alt={item.name} className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lime-400 font-black text-slate-950">
                {String(item.name || 'U').charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-bold text-white">{item.name}</p>
              <p className="font-mono text-xs text-lime-200/80">#{item.shirtNumber || '-'}</p>
              {item.position.length ? (
                <div className="mt-1 flex flex-wrap gap-1">
                  {item.position.map((position) => (
                    <span key={position} className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                      {position}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <span className="rounded-xl bg-lime-400 px-3 py-2 text-sm font-black tabular-nums text-slate-950">
            {item?.votes}
          </span>
        </div>
      ))}
    </div>
  )
}

function VoteModal({ match, onClose, onVoted }) {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingSummary, setLoadingSummary] = useState(true)
  const [selectedId, setSelectedId] = useState('')
  const [myVote, setMyVote] = useState(null)
  const [voteStatus, setVoteStatus] = useState(match.voteStatus)
  const [submitting, setSubmitting] = useState(false)
  const [summary, setSummary] = useState([])

  useEffect(() => {
    let cancelled = false

    async function loadInitialData() {
      const membersRequest = api
        .get('/members', { params: { limit: 100 } })
        .then(({ data }) => {
          if (!cancelled) setMembers(parseMembers(data))
        })
        .catch((error) => {
          if (!cancelled) toast.error(getApiErrorMessage(error, 'Không thể lấy danh sách thành viên.'))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })

      const summaryRequest = matchService
        .getMatchVotes(match._id)
        .then((data) => {
          const payload = parseVotePayload(data)
          if (!cancelled) {
            setMyVote(payload.myVote)
            setSummary(payload.summary)
            setVoteStatus(payload.voteStatus || match.voteStatus)
            setSelectedId(getVoteMemberId(payload.myVote))
          }
        })
        .catch((error) => {
          if (cancelled) return
          if (isNeedVoteBeforeSummaryError(error)) {
            setMyVote(null)
            setSummary([])
            setVoteStatus(match.voteStatus)
            return
          }
          toast.error(getApiErrorMessage(error, 'Không thể lấy tổng hợp bình chọn.'))
        })
        .finally(() => {
          if (!cancelled) setLoadingSummary(false)
        })

      await Promise.allSettled([membersRequest, summaryRequest])
    }

    loadInitialData()

    return () => {
      cancelled = true
    }
  }, [match._id, match.voteStatus])

  async function loadSummary() {
    const data = await matchService.getMatchVotes(match._id)
    const payload = parseVotePayload(data)
    setMyVote(payload.myVote)
    setSummary(payload.summary)
    setVoteStatus(payload.voteStatus || voteStatus)
    setSelectedId(getVoteMemberId(payload.myVote))
  }

  async function handleSubmit() {
    if (!selectedId) {
      toast.error('Vui lòng chọn một cầu thủ.')
      return
    }

    try {
      setSubmitting(true)
      const data = await matchService.voteMatch(match._id, selectedId)
      toast.success(data.message || 'Bình chọn thành công')
      await loadSummary()
      await onVoted()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể bình chọn.'))
    } finally {
      setSubmitting(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-slate-950/85 px-4 py-6 backdrop-blur-sm">
      <div className="mx-auto max-w-3xl rounded-2xl border border-white/12 bg-slate-950 p-5 shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-lime-300">Bình chọn</p>
            <h2 className="mt-1 font-display text-2xl tracking-wide text-white">{match.title}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10">
            Đóng
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {loadingSummary ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-slate-900/45 px-5 py-5 text-slate-300">
              <Spinner />
              Đang kiểm tra trạng thái bình chọn...
            </div>
          ) : myVote ? (
            <div className="rounded-2xl border border-lime-300/20 bg-lime-300/10 px-4 py-3 text-sm font-semibold text-lime-100">
              Bạn đã bình chọn
            </div>
          ) : null}

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-12 text-slate-300">
              <Spinner />
              Đang tải danh sách cầu thủ...
            </div>
          ) : members.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/45 px-5 py-8 text-center text-slate-400">
              Không có thành viên để bình chọn.
            </div>
          ) : (
            <div className="grid max-h-[420px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
              {members.map((member) => (
                <button
                  key={member._id}
                  type="button"
                  onClick={() => setSelectedId(member._id)}
                  className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                    selectedId === member._id
                      ? 'border-lime-300/60 bg-lime-300/10'
                      : 'border-white/10 bg-slate-900/60 hover:border-white/20'
                  }`}
                  disabled={submitting}
                >
                  {member.avatarUrl ? (
                    <img src={member.avatarUrl} alt={member.name} className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lime-400 font-black text-slate-950">
                      {String(member.name || 'U').charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-bold text-white">{member.name}</p>
                    <p className="font-mono text-xs text-lime-200/80">#{member.shirtNumber || '-'}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="flex justify-end border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || loadingSummary || submitting || !members.length || voteStatus === 'closed'}
              className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? <Spinner /> : null}
              {myVote ? 'Cập nhật bình chọn' : 'Bình chọn'}
            </button>
          </div>

          {myVote ? <VoteSummary summary={summary} /> : null}
        </div>
      </div>
    </div>,
    document.body,
  )
}

function AdminVotesModal({ match, onClose, onChanged }) {
  const [votes, setVotes] = useState([])
  const [summary, setSummary] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState('')

  async function loadAdminVotes() {
    const data = await matchService.getMatchVotesAdmin(match._id)
    setVotes(parseVoteList(data).map(normalizeAdminVote))
  }

  async function loadSummary() {
    const data = await matchService.getMatchVotes(match._id)
    setSummary(parseVoteList(data).map(normalizeVoteSummaryItem))
  }

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [adminData, summaryData] = await Promise.all([
          matchService.getMatchVotesAdmin(match._id),
          matchService.getMatchVotes(match._id),
        ])
        if (!cancelled) {
          setVotes(parseVoteList(adminData).map(normalizeAdminVote))
          setSummary(parseVoteList(summaryData).map(normalizeVoteSummaryItem))
        }
      } catch (error) {
        if (!cancelled) toast.error(getApiErrorMessage(error, 'Không thể lấy chi tiết bình chọn.'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [match._id])

  async function handleDelete(vote) {
    try {
      setDeletingId(vote._id)
      const data = await matchService.deleteMatchVote(match._id, vote._id)
      toast.success(data.message || 'Xoá vote thành công')
      await Promise.all([loadAdminVotes(), loadSummary(), onChanged()])
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể xoá vote.'))
    } finally {
      setDeletingId('')
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-slate-950/85 px-4 py-6 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl rounded-2xl border border-white/12 bg-slate-950 p-5 shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-lime-300">Admin</p>
            <h2 className="mt-1 font-display text-2xl tracking-wide text-white">Chi tiết bình chọn</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10">
            Đóng
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-300">
            <Spinner />
            Đang tải chi tiết bình chọn...
          </div>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_22rem]">
            <div className="space-y-3">
              {votes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/45 px-5 py-10 text-center text-slate-400">
                  Chưa có vote nào.
                </div>
              ) : (
                votes.map((vote) => (
                  <div key={vote._id} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-slate-400">
                        Người vote:{' '}
                        <span className="font-semibold text-white">
                          {vote.voter?.name || vote.voter?.username || vote.voter?._id || '-'}
                        </span>
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Bình chọn:{' '}
                        <span className="font-semibold text-lime-200">
                          {vote.member?.name || vote.member?.username || vote.member?._id || '-'}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {vote.createdAt ? formatMatchDate(vote.createdAt) : '-'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(vote)}
                      disabled={Boolean(deletingId)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-300/25 bg-rose-500/10 px-4 py-2 text-sm font-bold text-rose-100 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingId === vote._id ? <Spinner /> : null}
                      Xoá vote
                    </button>
                  </div>
                ))
              )}
            </div>
            <VoteSummary summary={summary} />
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

function TextField({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <input
        type={type}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-lime-300/70 focus:ring-4 focus:ring-lime-300/10"
      />
    </label>
  )
}

function TextArea({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <textarea
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={3}
        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-lime-300/70 focus:ring-4 focus:ring-lime-300/10"
      />
    </label>
  )
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-lime-300/70 focus:ring-4 focus:ring-lime-300/10"
      >
        {options.map(([optionValue, labelText]) => (
          <option key={optionValue} value={optionValue} className="bg-slate-950">
            {labelText}
          </option>
        ))}
      </select>
    </label>
  )
}

function MemberOption({ member, selected, onToggle }) {
  const positions = Array.isArray(member.position) ? member.position : [member.position].filter(Boolean)

  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
        selected
          ? 'border-lime-300/50 bg-lime-300/10'
          : 'border-white/10 bg-slate-950/50 hover:border-white/20'
      }`}
    >
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggle}
        className="mt-1 h-4 w-4 accent-lime-400"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {String(member.avatarUrl || member.avatar || '').trim() ? (
            <img
              src={member.avatarUrl || member.avatar}
              alt={member.name}
              className="h-9 w-9 rounded-full object-cover"
              loading="lazy"
            />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime-300 text-sm font-black text-slate-950">
              {String(member.name || member.username || 'U').charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{member.name || member.username}</p>
            {member.shirtNumber ? (
              <p className="font-mono text-xs text-lime-200/80">#{member.shirtNumber}</p>
            ) : null}
          </div>
        </div>
        {positions.length ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {positions.map((position) => (
              <span
                key={position}
                className="rounded-full bg-white/[0.06] px-2 py-1 text-[11px] font-semibold text-slate-300"
              >
                {position}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </label>
  )
}

function MatchFormModal({ initialMatch, members, loadingMembers, onClose, onSubmit }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...initialMatch,
    matchDate: toDateTimeLocal(initialMatch?.matchDate),
    bestPlayers: (initialMatch?.bestPlayers || [])
      .map((player) => (typeof player === 'string' ? player : player._id))
      .filter(Boolean),
    images: Array.isArray(initialMatch?.images) ? initialMatch.images.join('\n') : initialMatch?.images || '',
    isActive: initialMatch?.isActive ?? true,
  }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const isEdit = Boolean(initialMatch?._id)

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
  }

  function toggleBestPlayer(memberId) {
    setForm((current) => ({
      ...current,
      bestPlayers: current.bestPlayers.includes(memberId)
        ? current.bestPlayers.filter((id) => id !== memberId)
        : [...current.bestPlayers, memberId],
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.title.trim() || !form.matchDate || !form.location.trim()) {
      setError('Vui lòng nhập tên trận đấu, thời gian và địa điểm.')
      return
    }

    const payload = {
      ...form,
      homeScore: Number(form.homeScore || 0),
      awayScore: Number(form.awayScore || 0),
      images: String(form.images || '')
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
    }

    if (!String(payload.homeTeamLogo || '').trim()) delete payload.homeTeamLogo
    if (!String(payload.awayTeamLogo || '').trim()) delete payload.awayTeamLogo

    try {
      setSaving(true)
      await onSubmit(payload)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Không thể lưu trận đấu.'))
    } finally {
      setSaving(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-slate-950/90 px-4 pb-24 pt-6 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-white/12 bg-slate-950 shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-lime-300">
              {isEdit ? 'Cập nhật' : 'Tạo mới'}
            </p>
            <h2 className="mt-1 font-display text-2xl tracking-wide text-white">
              {isEdit ? 'Sửa trận đấu' : 'Tạo trận đấu'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            Đóng
          </button>
        </div>

        <form className="grid gap-5 p-5 pb-0" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label="Tên trận đấu" value={form.title} onChange={(value) => updateField('title', value)} />
            <TextField label="Đối thủ" value={form.opponent} onChange={(value) => updateField('opponent', value)} />
            <TextField
              label="Thời gian thi đấu"
              type="datetime-local"
              value={form.matchDate}
              onChange={(value) => updateField('matchDate', value)}
            />
            <TextField label="Địa điểm" value={form.location} onChange={(value) => updateField('location', value)} />
            <SelectField
              label="Loại trận đấu"
              value={form.type}
              onChange={(value) => updateField('type', value)}
              options={matchTypeOptions}
            />
            <SelectField
              label="Trạng thái kết quả"
              value={form.resultStatus}
              onChange={(value) => updateField('resultStatus', value)}
              options={[
                ['not_played', 'Chưa cập nhật kết quả'],
                ['played', 'Đã cập nhật kết quả'],
              ]}
            />
            <TextField
              label="Tên đội nhà"
              value={form.homeTeamName}
              onChange={(value) => updateField('homeTeamName', value)}
            />
            <TextField
              label="Tên đội khách"
              value={form.awayTeamName}
              onChange={(value) => updateField('awayTeamName', value)}
            />
            <TextField
              label="Logo đội nhà"
              value={form.homeTeamLogo}
              onChange={(value) => updateField('homeTeamLogo', value)}
              placeholder="Để trống để backend dùng logo mặc định"
            />
            <TextField
              label="Logo đội khách"
              value={form.awayTeamLogo}
              onChange={(value) => updateField('awayTeamLogo', value)}
              placeholder="Để trống để backend dùng logo mặc định"
            />
            <TextField
              label="Bàn thắng đội nhà"
              type="number"
              value={form.homeScore}
              onChange={(value) => updateField('homeScore', value)}
            />
            <TextField
              label="Bàn thắng đội khách"
              type="number"
              value={form.awayScore}
              onChange={(value) => updateField('awayScore', value)}
            />
            <TextField label="Video URL" value={form.videoUrl} onChange={(value) => updateField('videoUrl', value)} />
            <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 text-sm font-semibold text-slate-100">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => updateField('isActive', event.target.checked)}
                className="h-4 w-4 accent-lime-400"
              />
              Đang hoạt động
            </label>
          </div>

          <TextArea label="Ghi chú kết quả" value={form.resultNote} onChange={(value) => updateField('resultNote', value)} />
          <TextArea label="Mô tả" value={form.description} onChange={(value) => updateField('description', value)} />
          <TextArea
            label="Hình ảnh"
            value={form.images}
            onChange={(value) => updateField('images', value)}
            placeholder="Mỗi dòng một URL ảnh"
          />

          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
            <p className="text-sm font-bold text-white">Cầu thủ xuất sắc nhất trận</p>
            <p className="mt-1 text-sm text-slate-400">Chọn một hoặc nhiều cầu thủ xuất sắc.</p>
            {loadingMembers ? (
              <p className="mt-4 text-sm text-slate-300">Đang tải danh sách thành viên...</p>
            ) : members.length ? (
              <div className="mt-4 grid max-h-72 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                {members.map((member) => {
                  const memberId = member._id || member.id
                  return (
                    <MemberOption
                      key={memberId}
                      member={member}
                      selected={form.bestPlayers.includes(memberId)}
                      onToggle={() => toggleBestPlayer(memberId)}
                    />
                  )
                })}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-400">Không có thành viên để chọn.</p>
            )}
          </div>

          {error ? (
            <p className="rounded-xl border border-rose-300/20 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-100">
              {error}
            </p>
          ) : null}

          <div className="sticky bottom-0 -mx-5 flex flex-wrap justify-end gap-3 border-t border-white/10 bg-slate-950/95 px-5 py-4 backdrop-blur">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-lime-500/20 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}

export default function Matches() {
  const { user, isAuthenticated } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [activeTab, setActiveTab] = useState('next')
  const [matches, setMatches] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMembers, setLoadingMembers] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [modalMatch, setModalMatch] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [voteMatch, setVoteMatch] = useState(null)
  const [adminVoteMatch, setAdminVoteMatch] = useState(null)
  const [busyAction, setBusyAction] = useState(false)

  async function loadMatches(status = activeTab) {
    try {
      setLoading(true)
      setError('')
      const data = await matchService.getMatches({ matchStatus: status })
      setMatches(data.matches)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Không thể lấy danh sách trận đấu.'))
    } finally {
      setLoading(false)
    }
  }

  async function loadMembers() {
    try {
      setLoadingMembers(true)
      const { data } = await api.get('/members', { params: { limit: 100 } })
      setMembers(parseMembers(data))
    } catch {
      setMembers([])
    } finally {
      setLoadingMembers(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    async function fetchMatches() {
      try {
        const data = await matchService.getMatches({ matchStatus: activeTab })
        if (!cancelled) {
          setMatches(data.matches)
          setError('')
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Không thể lấy danh sách trận đấu.'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchMatches()

    return () => {
      cancelled = true
    }
  }, [activeTab])

  useEffect(() => {
    if (!isAdmin) return undefined
    let cancelled = false

    async function fetchMembers() {
      try {
        const { data } = await api.get('/members')
        if (!cancelled) setMembers(parseMembers(data))
      } catch {
        if (!cancelled) setMembers([])
      }
    }

    fetchMembers()

    return () => {
      cancelled = true
    }
  }, [isAdmin])

  useEffect(() => {
    if (!modalOpen && !voteMatch && !adminVoteMatch) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [adminVoteMatch, modalOpen, voteMatch])

  const visibleMatches = useMemo(() => {
    return matches.filter((match) => (match.matchStatus || activeTab) === activeTab)
  }, [activeTab, matches])

  function openCreateModal() {
    setModalMatch(null)
    setModalOpen(true)
    if (isAdmin && members.length === 0) loadMembers()
  }

  function openEditModal(match) {
    setModalMatch(match)
    setModalOpen(true)
    if (isAdmin && members.length === 0) loadMembers()
  }

  async function handleSubmit(payload) {
    if (modalMatch?._id) {
      await matchService.updateMatch(modalMatch._id, payload)
      setNotice('Cập nhật trận đấu thành công.')
    } else {
      await matchService.createMatch(payload)
      setNotice('Tạo trận đấu thành công.')
    }
    setModalOpen(false)
    setModalMatch(null)
    await loadMatches(activeTab)
  }

  async function handleGenerateWeekly() {
    try {
      setBusyAction(true)
      setNotice('')
      const data = await matchService.generateWeeklyMatches()
      setNotice(data.message || 'Tạo lịch tuần này thành công.')
      await loadMatches(activeTab)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Không thể tạo lịch tuần này.'))
    } finally {
      setBusyAction(false)
    }
  }

  async function handleDelete(match) {
    const ok = window.confirm('Bạn có chắc chắn muốn xoá trận đấu này không?')
    if (!ok) return

    try {
      setBusyAction(true)
      setNotice('')
      await matchService.deleteMatch(match._id)
      setNotice('Xoá trận đấu thành công.')
      await loadMatches(activeTab)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Không thể xoá trận đấu.'))
    } finally {
      setBusyAction(false)
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-300">
            ACME FC
          </p>
          <h1 className="font-display text-4xl tracking-wide text-white sm:text-5xl">
            Lịch & Kết quả trận đấu
          </h1>
          <p className="text-slate-400">
            Theo dõi lịch thi đấu, tỷ số, kết quả và cầu thủ nổi bật của từng trận.
          </p>
        </div>

        {isAdmin ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGenerateWeekly}
              disabled={busyAction}
              className="rounded-xl border border-lime-300/30 bg-lime-300/10 px-4 py-2.5 text-sm font-bold text-lime-100 transition hover:bg-lime-300/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Tạo lịch tuần này
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-lime-500/20 transition hover:bg-lime-300"
            >
              Tạo trận đấu
            </button>
          </div>
        ) : null}
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              if (activeTab !== tab.id) setLoading(true)
              setActiveTab(tab.id)
              setNotice('')
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? 'bg-lime-400 text-slate-950 shadow-lg shadow-lime-500/25'
                : 'border border-white/10 bg-slate-900/60 text-slate-300 hover:border-white/20 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice ? (
        <p className="rounded-2xl border border-lime-300/20 bg-lime-300/10 px-5 py-4 text-sm font-medium text-lime-100">
          {notice}
        </p>
      ) : null}

      {error ? (
        <p className="rounded-2xl border border-rose-300/20 bg-rose-500/10 px-5 py-4 text-sm font-medium text-rose-100">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-10 text-center text-slate-300">
          Đang tải danh sách trận đấu...
        </div>
      ) : visibleMatches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/45 px-6 py-14 text-center">
          <p className="font-display text-2xl tracking-wide text-white">Chưa có trận đấu</p>
          <p className="mt-2 text-slate-400">
            Không tìm thấy trận đấu trong tab hiện tại.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {visibleMatches.map((match) => (
            <MatchCard
              key={match._id}
              match={match}
              isAdmin={isAdmin}
              isAuthenticated={isAuthenticated}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onVote={setVoteMatch}
              onAdminVotes={setAdminVoteMatch}
            />
          ))}
        </div>
      )}

      {modalOpen ? (
        <MatchFormModal
          initialMatch={modalMatch}
          members={members}
          loadingMembers={loadingMembers}
          onClose={() => {
            setModalOpen(false)
            setModalMatch(null)
          }}
          onSubmit={handleSubmit}
        />
      ) : null}

      {voteMatch ? (
        <VoteModal
          match={voteMatch}
          onClose={() => setVoteMatch(null)}
          onVoted={() => loadMatches(activeTab)}
        />
      ) : null}

      {adminVoteMatch ? (
        <AdminVotesModal
          match={adminVoteMatch}
          onClose={() => setAdminVoteMatch(null)}
          onChanged={() => loadMatches(activeTab)}
        />
      ) : null}
    </div>
  )
}
