// All REST calls live here. If your Starter Project #4 URLs differ, change them in this one file.
const authHeaders = (token) => (token ? { Authorization: `Token ${token}` } : {})

async function request(url, options = {}) {
  const res = await fetch(url, options)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.json()
}

// Normalise a grid that may arrive as an array of rows or a flat string.
export function normaliseGrid(grid, size) {
  if (Array.isArray(grid)) return grid.map((r) => (Array.isArray(r) ? r : String(r).split('')))
  const flat = String(grid || '').replace(/[^A-Za-z]/g, '').split('')
  const n = size || Math.round(Math.sqrt(flat.length))
  return Array.from({ length: n }, (_, r) => flat.slice(r * n, r * n + n))
}

export const normaliseGame = (g) => ({
  ...g,
  grid: normaliseGrid(g.grid, g.size),
  solution_words: (g.solution_words || []).map((w) => w.toUpperCase()),
})

export const fetchNewGame = async (size) => normaliseGame(await request(`/api/game/${size}/`))
export const fetchGame = async (id) => normaliseGame(await request(`/api/games/${id}/`))

export async function listGames() {
  const data = await request('/api/games/')
  return Array.isArray(data) ? data : data.results || []
}

export async function fetchLeaderboard(gameId) {
  try {
    const data = await request(`/api/games/${gameId}/leaderboard`)
    return data.entries || []
  } catch {
    return [] // game with no leaderboard yet
  }
}

// Best first: most words, then fastest.
export const sortEntries = (entries) =>
  [...entries].sort(
    (a, b) => b.words_found_count - a.words_found_count || a.total_time_seconds - b.total_time_seconds
  )

export const submitScore = (gameId, body, token) =>
  request(`/api/games/${gameId}/leaderboard`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(body),
  })

// Authenticated users (assumes token auth endpoints; adjust to match your Django project).
export const login = (username, password) =>
  request('/api/auth/login/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
