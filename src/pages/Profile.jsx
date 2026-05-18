import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import ImageCropperModal from '../components/ImageCropperModal.jsx'
import { STORAGE_USER } from '../constants/auth.js'
import { useAuth } from '../hooks/useAuth.js'
import { api, getApiErrorMessage } from '../services/api.js'
import { uploadFile } from '../services/uploadService.js'
import { getUserInitial, hasUserAvatar } from '../utils/userAvatar.js'

const tabs = [
  { id: 'account', label: 'Thông tin cá nhân' },
  { id: 'member', label: 'Thông tin thành viên' },
  { id: 'password', label: 'Đổi mật khẩu' },
]

const emptyMemberForm = {
  name: '',
  birthday: '',
  position: [],
  shirtNumber: '',
  avatarUrl: '',
  description: '',
}

const FOOTBALL_7_POSITIONS = [
  'Thủ môn',
  'Hậu vệ trái',
  'Hậu vệ phải',
  'Thòng',
  'Tiền vệ',
  'Tiền đạo'
]

function parseUser(responseBody) {
  return responseBody?.data ?? responseBody?.user ?? null
}

function parseMember(responseBody) {
  return responseBody?.data ?? responseBody?.member ?? null
}

function toDateInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

function normalizePositions(position) {
  return (Array.isArray(position) ? position : [position].filter(Boolean)).filter((item) =>
    FOOTBALL_7_POSITIONS.includes(item),
  )
}

function Spinner({ className = 'h-4 w-4' }) {
  return (
    <span
      className={`${className} inline-block animate-spin rounded-full border-2 border-current border-r-transparent align-[-0.125em]`}
      aria-hidden
    />
  )
}

function SkeletonPanel() {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
      <div className="flex items-center gap-4">
        <div className="h-20 w-20 animate-pulse rounded-full bg-white/10" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-32 animate-pulse rounded bg-white/10" />
          <div className="h-7 w-60 max-w-full animate-pulse rounded bg-white/10" />
          <div className="h-4 w-44 animate-pulse rounded bg-white/10" />
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-20 animate-pulse rounded-xl bg-white/[0.06]" />
        ))}
      </div>
    </div>
  )
}

function ProfileAvatar({ user, avatarUrl, size = 'large' }) {
  const className = size === 'large' ? 'h-24 w-24 text-4xl' : 'h-14 w-14 text-xl'
  const source = avatarUrl ?? user?.avatar ?? user?.avatarUrl
  const avatarUser = { ...user, avatar: source }

  return (
    <div
      className={`${className} flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-lime-300/25 bg-gradient-to-br from-lime-300 to-emerald-500 font-black text-slate-950 shadow-lg shadow-lime-500/20`}
    >
      {hasUserAvatar(avatarUser) ? (
        <img
          src={String(source).trim()}
          alt={user?.name || user?.username || 'User'}
          className="h-full w-full object-cover"
        />
      ) : (
        getUserInitial(user)
      )}
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-1 break-words text-base font-semibold text-slate-100">{value || '-'}</p>
    </div>
  )
}

function PrimaryButton({ children, loading, className = '', ...props }) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-lime-500/20 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  )
}

function AccountInfo({ user, loading, onUpdated }) {
  const { updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [avatar, setAvatar] = useState(user?.avatar || '')
  const [pendingAvatarFile, setPendingAvatarFile] = useState(null)
  const [cropImage, setCropImage] = useState(null)
  const [cropFileName, setCropFileName] = useState('user-avatar.jpg')
  const [saving, setSaving] = useState(false)

  if (loading) return <SkeletonPanel />
  if (!user) return null

  function handleAvatarSelect(event) {
    const file = event.target.files?.[0]
    if (!file) return

    setCropFileName(file.name || 'user-avatar.jpg')
    setCropImage(URL.createObjectURL(file))
    event.target.value = ''
  }

  function handleCropCancel() {
    if (cropImage?.startsWith('blob:')) URL.revokeObjectURL(cropImage)
    setCropImage(null)
  }

  function handleCropConfirm(file) {
    if (avatar?.startsWith('blob:')) URL.revokeObjectURL(avatar)
    if (cropImage?.startsWith('blob:')) URL.revokeObjectURL(cropImage)
    setPendingAvatarFile(file)
    setAvatar(URL.createObjectURL(file))
    setCropImage(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) {
      toast.error('Vui lòng nhập họ và tên.')
      return
    }

    try {
      setSaving(true)
      let nextAvatar = avatar
      if (pendingAvatarFile) {
        const upload = await uploadFile(pendingAvatarFile, 'users')
        nextAvatar = upload.url
        toast.success(upload.message || 'Upload avatar thành công')
      }
      const { data } = await api.put('/auth/me', {
        name: name.trim(),
        avatar: nextAvatar,
      })
      const nextUser = parseUser(data)
      if (!nextUser) throw new Error('Phản hồi /auth/me không hợp lệ')
      updateUser(nextUser)
      localStorage.setItem(STORAGE_USER, JSON.stringify(nextUser))
      toast.success(data.message || 'Cập nhật thông tin cá nhân thành công')
      setAvatar(nextUser.avatar || nextAvatar)
      setPendingAvatarFile(null)
      setEditing(false)
      onUpdated(nextUser)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật thông tin cá nhân.'))
    } finally {
      setSaving(false)
    }
  }

  const statusLabel = user.isActive ? 'Đang hoạt động' : 'Tạm khoá'

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <ProfileAvatar user={user} avatarUrl={avatar} />
            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-300">
                Hồ sơ tài khoản
              </p>
              <h2 className="mt-2 truncate font-display text-3xl tracking-wide text-white">
                {user.name || user.username || 'User'}
              </h2>
              <p className="mt-1 truncate font-mono text-sm text-lime-200/80">
                @{user.username || 'user'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditing((value) => !value)}
            className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            {editing ? 'Huỷ chỉnh sửa' : 'Chỉnh sửa'}
          </button>
        </div>

        {editing ? (
          <form className="mt-6 grid gap-4 border-t border-white/10 pt-5" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-sm font-semibold text-slate-200">Họ và tên</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-lime-300/70 focus:ring-4 focus:ring-lime-300/10"
              />
            </label>
            <label className="hidden">
              <span className="text-sm font-semibold text-slate-200">Avatar</span>
              <input
                value={avatar}
                onChange={(event) => setAvatar(event.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-lime-300/70 focus:ring-4 focus:ring-lime-300/10"
                placeholder="https://..."
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-200">Upload avatar mới</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarSelect}
                disabled={saving}
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-200 file:mr-4 file:rounded-lg file:border-0 file:bg-lime-400 file:px-3 file:py-2 file:text-sm file:font-bold file:text-slate-950"
              />
              {pendingAvatarFile ? (
                <span className="mt-2 block text-sm font-medium text-lime-200">
                  Đã chọn ảnh mới. Ảnh sẽ được upload khi lưu.
                </span>
              ) : null}
            </label>
            <PrimaryButton type="submit" loading={saving} className="w-full sm:w-fit">
              Lưu thông tin
            </PrimaryButton>
          </form>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <InfoRow label="Họ và tên" value={user.name} />
        <InfoRow label="Username" value={user.username} />
        <InfoRow label="Role" value={user.role} />
        <InfoRow label="Trạng thái tài khoản" value={statusLabel} />
      </div>
      {cropImage ? (
        <ImageCropperModal
          imageSrc={cropImage}
          fileName={cropFileName}
          onCancel={handleCropCancel}
          onConfirm={handleCropConfirm}
        />
      ) : null}
    </section>
  )
}

function MemberInfo({ authUser }) {
  const [member, setMember] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(emptyMemberForm)
  const [saving, setSaving] = useState(false)
  const [pendingAvatarFile, setPendingAvatarFile] = useState(null)
  const [cropImage, setCropImage] = useState(null)
  const [cropFileName, setCropFileName] = useState('member-avatar.jpg')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadMember() {
      try {
        const { data } = await api.get('/members/me')
        const nextMember = parseMember(data)
        if (!nextMember) throw new Error('Phản hồi /members/me không hợp lệ')
        if (!cancelled) {
          setMember(nextMember)
          setNotFound(false)
          setEditing(false)
          setForm({
            name: nextMember.name || '',
            birthday: toDateInput(nextMember.birthday),
            position: normalizePositions(nextMember.position),
            shirtNumber: nextMember.shirtNumber ?? '',
            avatarUrl: nextMember.avatarUrl || '',
            description: nextMember.description || '',
          })
          setPendingAvatarFile(null)
        }
      } catch (error) {
        if (!cancelled) {
          const status = error.response?.status
          setMember(null)
          setNotFound(status === 404)
          if (status !== 404) {
            toast.error(getApiErrorMessage(error, 'Không thể lấy thông tin thành viên.'))
          }
          setForm({
            ...emptyMemberForm,
            name: authUser?.name || '',
            avatarUrl: authUser?.avatar || '',
          })
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadMember()

    return () => {
      cancelled = true
    }
  }, [authUser?.avatar, authUser?.name, reloadKey])

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function handleAvatarSelect(event) {
    const file = event.target.files?.[0]
    if (!file) return

    setCropFileName(file.name || 'member-avatar.jpg')
    setCropImage(URL.createObjectURL(file))
    event.target.value = ''
  }

  function handleCropCancel() {
    if (cropImage?.startsWith('blob:')) URL.revokeObjectURL(cropImage)
    setCropImage(null)
  }

  function handleCropConfirm(file) {
    if (form.avatarUrl?.startsWith('blob:')) URL.revokeObjectURL(form.avatarUrl)
    if (cropImage?.startsWith('blob:')) URL.revokeObjectURL(cropImage)
    setPendingAvatarFile(file)
    updateField('avatarUrl', URL.createObjectURL(file))
    setCropImage(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.name.trim()) {
      toast.error('Vui lòng nhập họ và tên thành viên.')
      return
    }
    if (!form.position.length) {
      toast.error('Vui lòng chọn ít nhất một vị trí thi đấu.')
      return
    }

    try {
      setSaving(true)
      let nextAvatarUrl = form.avatarUrl
      if (pendingAvatarFile) {
        const upload = await uploadFile(pendingAvatarFile, 'members')
        nextAvatarUrl = upload.url
        toast.success(upload.message || 'Upload avatar thành viên thành công')
      }
      const payload = {
        name: form.name.trim(),
        birthday: form.birthday || '',
        position: form.position,
        shirtNumber: form.shirtNumber === '' ? undefined : Number(form.shirtNumber),
        avatarUrl: nextAvatarUrl,
        description: form.description,
      }
      const response = member?._id
        ? await api.put(`/members/${member._id}`, payload)
        : await api.post('/members/me', payload)
      toast.success(response.data?.message || 'Lưu thông tin thành viên thành công')
      setLoading(true)
      setReloadKey((value) => value + 1)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể lưu thông tin thành viên.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <SkeletonPanel />

  if (notFound && !editing) {
    return (
      <section className="rounded-2xl border border-dashed border-white/15 bg-slate-900/50 px-6 py-12 text-center">
        <p className="font-display text-3xl tracking-wide text-white">Chưa có hồ sơ thành viên</p>
        <p className="mx-auto mt-2 max-w-xl text-slate-400">
          Tạo hồ sơ thành viên để hiển thị ngày sinh, vị trí, số áo và mô tả cá nhân.
        </p>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="mt-6 rounded-xl bg-lime-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-lime-500/20 transition hover:bg-lime-300"
        >
          Đăng ký thông tin thành viên
        </button>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      {member && !editing ? (
        <>
          <div className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <ProfileAvatar user={{ name: member.name, avatar: member.avatarUrl }} avatarUrl={member.avatarUrl} />
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-300">
                  Hồ sơ thành viên
                </p>
                <h2 className="mt-2 font-display text-3xl tracking-wide text-white">{member.name}</h2>
                <p className="mt-1 text-sm font-semibold text-slate-400">
                  Trạng thái: {member.status || 'active'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Chỉnh sửa
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <InfoRow label="Họ và tên" value={member.name} />
            <InfoRow label="Ngày sinh" value={toDateInput(member.birthday)} />
            <InfoRow label="Số áo" value={member.shirtNumber} />
            <InfoRow label="Mô tả" value={member.description} />
          </div>
          {Array.isArray(member.position) && member.position.length ? (
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Vị trí</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {member.position.map((position) => (
                  <span
                    key={position}
                    className="rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-sm font-semibold text-lime-100"
                  >
                    {position}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <MemberForm
          form={form}
          saving={saving}
          pendingAvatarFile={pendingAvatarFile}
          hasMember={Boolean(member?._id)}
          onChange={updateField}
          onAvatarSelect={handleAvatarSelect}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(false)}
        />
      )}
      {cropImage ? (
        <ImageCropperModal
          imageSrc={cropImage}
          fileName={cropFileName}
          onCancel={handleCropCancel}
          onConfirm={handleCropConfirm}
        />
      ) : null}
    </section>
  )
}

function MemberForm({ form, saving, pendingAvatarFile, hasMember, onChange, onAvatarSelect, onSubmit, onCancel }) {
  return (
    <form className="grid gap-4 rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20" onSubmit={onSubmit}>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-300">
          {hasMember ? 'Cập nhật hồ sơ' : 'Đăng ký hồ sơ'}
        </p>
        <h2 className="mt-2 font-display text-3xl tracking-wide text-white">Thông tin thành viên</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <TextInput label="Họ và tên" value={form.name} onChange={(value) => onChange('name', value)} />
        <TextInput label="Ngày sinh" type="date" value={form.birthday} onChange={(value) => onChange('birthday', value)} />
        <TextInput label="Số áo" type="number" value={form.shirtNumber} onChange={(value) => onChange('shirtNumber', value)} />
        <TextInput label="Avatar thành viên" value={form.avatarUrl} onChange={(value) => onChange('avatarUrl', value)} placeholder="https://..." className="display-none" />
        <label className="block">
          <span className="text-sm font-semibold text-slate-200">Upload avatar thành viên</span>
          <input
            type="file"
            accept="image/*"
            onChange={onAvatarSelect}
            disabled={saving}
            className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-200 file:mr-4 file:rounded-lg file:border-0 file:bg-lime-400 file:px-3 file:py-2 file:text-sm file:font-bold file:text-slate-950"
          />
          {pendingAvatarFile ? (
            <span className="mt-2 block text-sm font-medium text-lime-200">
              Đã chọn ảnh mới. Ảnh sẽ được upload khi lưu.
            </span>
          ) : null}
        </label>
      </div>
      <PositionSelector
        value={form.position}
        onChange={(nextPosition) => onChange('position', nextPosition)}
      />
      <TextAreaInput label="Mô tả" value={form.description} onChange={(value) => onChange('description', value)} />
      <div className="flex flex-wrap gap-3">
        <PrimaryButton type="submit" loading={saving}>
          Lưu thông tin
        </PrimaryButton>
        {hasMember ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Huỷ
          </button>
        ) : null}
      </div>
    </form>
  )
}

function PositionSelector({ value, onChange }) {
  const selected = Array.isArray(value) ? value : []

  function togglePosition(position) {
    onChange(
      selected.includes(position)
        ? selected.filter((item) => item !== position)
        : [...selected, position],
    )
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
      <p className="text-sm font-semibold text-slate-200">Vị trí thi đấu</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {FOOTBALL_7_POSITIONS.map((position) => {
          const isSelected = selected.includes(position)
          return (
            <button
              key={position}
              type="button"
              onClick={() => togglePosition(position)}
              className={`rounded-full border px-3 py-2 text-sm font-semibold transition ${
                isSelected
                  ? 'border-lime-300/50 bg-lime-300 text-slate-950'
                  : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20 hover:text-white'
              }`}
            >
              {position}
            </button>
          )
        })}
      </div>
      {selected.length ? (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
          {selected.map((position) => (
            <span
              key={position}
              className="rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-sm font-semibold text-lime-100"
            >
              {position}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function TextInput({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <input
        type={type}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-lime-300/70 focus:ring-4 focus:ring-lime-300/10"
      />
    </label>
  )
}

function TextAreaInput({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <textarea
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-lime-300/70 focus:ring-4 focus:ring-lime-300/10"
      />
    </label>
  )
}

function ChangePasswordForm() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [submitting, setSubmitting] = useState(false)

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!form.currentPassword.trim() || !form.newPassword.trim() || !form.confirmPassword.trim()) {
      toast.error('Vui lòng nhập đầy đủ thông tin đổi mật khẩu.')
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error('Mật khẩu mới và nhập lại mật khẩu mới không trùng nhau.')
      return
    }
    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      toast.error('Chức năng đổi mật khẩu chưa được hỗ trợ')
    }, 250)
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-300">
          Bảo mật
        </p>
        <h2 className="mt-2 font-display text-3xl tracking-wide text-white">Đổi mật khẩu</h2>
      </div>

      <form className="mt-6 grid gap-4" onSubmit={handleSubmit} noValidate>
        <TextInput label="Mật khẩu hiện tại" type="password" value={form.currentPassword} onChange={(value) => updateField('currentPassword', value)} />
        <TextInput label="Mật khẩu mới" type="password" value={form.newPassword} onChange={(value) => updateField('newPassword', value)} />
        <TextInput label="Nhập lại mật khẩu mới" type="password" value={form.confirmPassword} onChange={(value) => updateField('confirmPassword', value)} />
        <PrimaryButton type="submit" loading={submitting} className="w-full sm:w-fit">
          Cập nhật mật khẩu
        </PrimaryButton>
      </form>
    </section>
  )
}

export default function Profile() {
  const { accessToken, user: authUser } = useAuth()
  const [activeTab, setActiveTab] = useState('account')
  const [user, setUser] = useState(authUser)
  const [loadingProfile, setLoadingProfile] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadProfile() {
      try {
        const { data } = await api.get('/auth/me', {
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
        })
        const nextUser = parseUser(data)
        if (!nextUser) throw new Error('Phản hồi /auth/me không hợp lệ')
        if (!cancelled) setUser(nextUser)
      } catch (error) {
        if (!cancelled) {
          toast.error(getApiErrorMessage(error, 'Không thể lấy thông tin người dùng.'))
        }
      } finally {
        if (!cancelled) setLoadingProfile(false)
      }
    }

    loadProfile()

    return () => {
      cancelled = true
    }
  }, [accessToken])

  const content = useMemo(() => {
    if (activeTab === 'member') return <MemberInfo authUser={user || authUser} />
    if (activeTab === 'password') return <ChangePasswordForm />
    return (
      <AccountInfo
        key={`${user?._id || 'profile'}-${user?.name || ''}-${user?.avatar || ''}`}
        user={user}
        loading={loadingProfile}
        onUpdated={setUser}
      />
    )
  }, [activeTab, authUser, loadingProfile, user])

  const currentUser = user || authUser

  return (
    <div className="space-y-8">
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-lime-300">
          Tài khoản
        </p>
        <h1 className="font-display text-4xl tracking-wide text-white sm:text-5xl">
          Thông tin cá nhân
        </h1>
        <p className="text-slate-400">
          Quản lý tài khoản, hồ sơ thành viên và bảo mật đăng nhập.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <aside className="rounded-2xl border border-white/10 bg-slate-900/70 p-3 shadow-xl shadow-black/20">
          <div className="mb-3 flex items-center gap-3 border-b border-white/10 px-2 pb-3">
            <ProfileAvatar user={currentUser} size="small" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">
                {currentUser?.name || currentUser?.username || 'User'}
              </p>
              <p className="truncate font-mono text-xs text-lime-200/80">
                @{currentUser?.username || 'user'}
              </p>
            </div>
          </div>

          <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="Menu hồ sơ">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-lime-400 text-slate-950 shadow-lg shadow-lime-500/20'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <div>{content}</div>
      </div>
    </div>
  )
}
