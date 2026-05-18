import { api } from './api.js'

export async function uploadFile(file, folder) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('folder', folder)

  const { data } = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  const url = data?.data?.url ?? data?.url
  if (!url) {
    throw new Error('Upload không trả về URL hợp lệ')
  }

  return { ...data, url }
}
