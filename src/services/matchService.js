import { api } from './api.js'

function parseList(responseBody) {
  return Array.isArray(responseBody?.data) ? responseBody.data : []
}

function parseItem(responseBody) {
  return responseBody?.data ?? null
}

export async function getMatches(params) {
  const { data } = await api.get('/matches', { params })
  return { ...data, matches: parseList(data) }
}

export async function getMatchById(id) {
  const { data } = await api.get(`/matches/${id}`)
  return { ...data, match: parseItem(data) }
}

export async function createMatch(payload) {
  const { data } = await api.post('/matches', payload)
  return { ...data, match: parseItem(data) }
}

export async function updateMatch(id, payload) {
  const { data } = await api.put(`/matches/${id}`, payload)
  return { ...data, match: parseItem(data) }
}

export async function deleteMatch(id) {
  const { data } = await api.delete(`/matches/${id}`)
  return data
}

export async function generateWeeklyMatches() {
  const { data } = await api.post('/matches/generate-weekly')
  return data
}

export async function voteMatch(matchId, memberId) {
  const { data } = await api.post(`/matches/${matchId}/vote`, { memberId })
  return data
}

export async function getMatchVotes(matchId) {
  const { data } = await api.get(`/matches/${matchId}/votes`)
  return data
}

export async function getMatchVotesAdmin(matchId) {
  const { data } = await api.get(`/matches/${matchId}/votes/admin`)
  return data
}

export async function deleteMatchVote(matchId, voteId) {
  const { data } = await api.delete(`/matches/${matchId}/votes/${voteId}`)
  return data
}
