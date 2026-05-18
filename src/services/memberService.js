import { api } from './api.js'

function parseList(responseBody) {
  return Array.isArray(responseBody?.data) ? responseBody.data : []
}

function parsePagination(responseBody, fallbackLimit = 10) {
  return (
    responseBody?.pagination ?? {
      page: 1,
      limit: fallbackLimit,
      total: parseList(responseBody).length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    }
  )
}

export async function getMembers(params) {
  const { data } = await api.get('/members', { params })
  return {
    ...data,
    members: parseList(data),
    pagination: parsePagination(data, params?.limit),
  }
}

export async function approveMember(id) {
  const { data } = await api.put(`/members/${id}/approve`)
  return data
}

export async function rejectMember(id) {
  const { data } = await api.put(`/members/${id}/reject`)
  return data
}
