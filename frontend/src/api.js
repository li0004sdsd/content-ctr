const BASE_URL = 'http://localhost:8044'

export async function apiCall(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers
  })

  if (response.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    window.location.href = '/login'
    return
  }

  return response
}

export async function login(username, password) {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  return res
}

export async function register(username, email, password) {
  const res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password })
  })
  return res
}

export async function getContents() {
  return apiCall('/api/contents')
}

export async function createContent(data) {
  return apiCall('/api/contents', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export async function updateContent(id, data) {
  return apiCall(`/api/contents/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
}

export async function deleteContent(id) {
  return apiCall(`/api/contents/${id}`, { method: 'DELETE' })
}

export async function getCtrStats(contentId) {
  return apiCall(`/api/ctr/stats/${contentId}`)
}

export async function recordImpression(contentId, platform) {
  return apiCall('/api/ctr/impression', {
    method: 'POST',
    body: JSON.stringify({ contentId, platform })
  })
}

export async function recordClick(contentId, platform) {
  return apiCall('/api/ctr/click', {
    method: 'POST',
    body: JSON.stringify({ contentId, platform })
  })
}

export async function getAnalyticsOverview() {
  return apiCall('/api/analytics/overview')
}

export async function getAnalyticsByPlatform() {
  return apiCall('/api/analytics/by-platform')
}

export async function getAnalyticsTrend(contentId, days = 7) {
  const params = new URLSearchParams()
  if (contentId) params.set('contentId', contentId)
  params.set('days', days)
  return apiCall(`/api/analytics/trend?${params.toString()}`)
}

export async function getAbTests() {
  return apiCall('/api/abtests')
}

export async function createAbTest(data) {
  return apiCall('/api/abtests', {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

export async function getAbTest(id) {
  return apiCall(`/api/abtests/${id}`)
}

export async function recordAbImpression(testId, variantId) {
  return apiCall(`/api/abtests/${testId}/impression/${variantId}`, {
    method: 'POST'
  })
}

export async function recordAbClick(testId, variantId) {
  return apiCall(`/api/abtests/${testId}/click/${variantId}`, {
    method: 'POST'
  })
}

export async function declareWinner(testId, variantId) {
  return apiCall(`/api/abtests/${testId}/declare-winner/${variantId}`, {
    method: 'POST'
  })
}
