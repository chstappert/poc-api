const BASE_URL = process.env.TEST_API_URL || 'http://localhost:3000'
const API_KEY = process.env.TEST_API_KEY || 'bm_H3xtq0MQok7yXrv2nHEAqqOvdDvmHCc0Qvqv9R4Z1jGqUO1l'

const headers = {
  'Authorization': `Bearer ${API_KEY}`,
  'Content-Type': 'application/json',
}

export async function api(method: string, path: string, body?: unknown) {
  const opts: RequestInit = { method, headers }
  if (body) opts.body = JSON.stringify(body)
  const res = await fetch(`${BASE_URL}${path}`, opts)
  const text = await res.text()
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    data = text
  }
  return { status: res.status, data, headers: res.headers }
}

export async function apiNoAuth(method: string, path: string) {
  const res = await fetch(`${BASE_URL}${path}`, { method })
  const text = await res.text()
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    data = text
  }
  return { status: res.status, data, headers: res.headers }
}
