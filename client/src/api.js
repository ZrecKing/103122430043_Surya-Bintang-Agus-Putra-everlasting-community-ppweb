// Lapisan akses API backend NestJS + manajemen token JWT
const BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '')
const TOKEN_KEY = 'ecm_access_token'
const USER_KEY = 'ecm_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getSavedUser() {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw || !getToken()) return null
  try {
    return JSON.parse(raw)
  } catch {
    clearAuthSession()
    return null
  }
}

export function setAuthSession(accessToken, user) {
  localStorage.setItem(TOKEN_KEY, accessToken)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

function extractErrorMessage(data) {
  const raw = data?.message
  if (Array.isArray(raw)) return raw.join(', ')
  if (typeof raw === 'string') return raw
  if (raw && typeof raw === 'object') {
    if (Array.isArray(raw.message)) return raw.message.join(', ')
    if (typeof raw.message === 'string') return raw.message
  }
  return null
}

async function request(path, options = {}) {
  const { skipAuth = false, headers: customHeaders = {}, ...fetchOptions } = options
  const headers = {
    'Content-Type': 'application/json',
    ...customHeaders,
  }

  if (!skipAuth) {
    const token = getToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
    })
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan backend berjalan di ' + BASE_URL)
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const pesan = extractErrorMessage(data)
    const err = new Error(pesan ?? `Permintaan gagal (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

// Endpoint Autentikasi
export const registerUser = (body) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify(body), skipAuth: true })
export const loginUser = (body) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(body), skipAuth: true })
export const ambilProfil = () => request('/auth/me')

// Endpoint Anggota (terproteksi JwtAuthGuard)
export const ambilAnggota = () => request('/anggota')
export const buatAnggota = (body) => request('/anggota', { method: 'POST', body: JSON.stringify(body) })
export const ubahAnggota = (id, body) => request(`/anggota/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
export const hapusAnggotaApi = (id) => request(`/anggota/${id}`, { method: 'DELETE' })

// Endpoint AI (terproteksi JwtAuthGuard, hasil hanya untuk draf human-in-the-loop)
export const parseAnggotaAi = (teks) =>
  request('/ai/parse-anggota', { method: 'POST', body: JSON.stringify({ teks }) })
