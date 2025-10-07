const BASE_URL = process.env.BITRIX_BASE_URL

export async function post<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })

  if (!res.ok)
    throw new Error(`Request failed: ${res.status} ${res.statusText}`)
  return res.json() as Promise<T>
}
