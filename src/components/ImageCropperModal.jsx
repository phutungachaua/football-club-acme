import { useState } from 'react'
import { createPortal } from 'react-dom'
import Cropper from 'react-easy-crop'

function createImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', reject)
    image.setAttribute('crossOrigin', 'anonymous')
    image.src = url
  })
}

async function getCroppedFile(imageSrc, cropPixels, fileName = 'avatar.jpg') {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  canvas.width = cropPixels.width
  canvas.height = cropPixels.height

  ctx.drawImage(
    image,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    cropPixels.width,
    cropPixels.height,
  )

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Không thể tạo ảnh đã crop'))
          return
        }
        resolve(new File([blob], fileName, { type: blob.type || 'image/jpeg' }))
      },
      'image/jpeg',
      0.92,
    )
  })
}

export default function ImageCropperModal({ imageSrc, fileName, onCancel, onConfirm }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [confirming, setConfirming] = useState(false)

  async function handleConfirm() {
    if (!croppedAreaPixels) return
    try {
      setConfirming(true)
      const file = await getCroppedFile(imageSrc, croppedAreaPixels, fileName)
      onConfirm(file)
    } finally {
      setConfirming(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/85 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/12 bg-slate-950 shadow-2xl shadow-black/50">
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="font-display text-2xl tracking-wide text-white">Cắt ảnh avatar</h2>
          <p className="mt-1 text-sm text-slate-400">Kéo ảnh và phóng to/thu nhỏ để chọn vùng hiển thị.</p>
        </div>

        <div className="relative h-[360px] bg-black">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
          />
        </div>

        <div className="space-y-4 p-5">
          <label className="block">
            <span className="text-sm font-semibold text-slate-200">Zoom</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              className="mt-2 w-full accent-lime-400"
            />
          </label>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={confirming}
              className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={confirming}
              className="rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-lime-500/20 transition hover:bg-lime-300 disabled:opacity-60"
            >
              {confirming ? 'Đang xử lý...' : 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
