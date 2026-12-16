import { getClientJwtToken } from "@/lib/token"

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "")

export class ApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
  }
}

type ApiFetchOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"
  body?: unknown
  /** Attach the Better Auth JWT (default: true). */
  auth?: boolean
  signal?: AbortSignal
}

/**
 * Small typed wrapper around `fetch` for the RentHub Express API.
 * Automatically attaches the current Better Auth JWT as a Bearer token.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { method = "GET", body, auth = true, signal } = options
  const headers: Record<string, string> = { Accept: "application/json" }

  if (body !== undefined) {
    headers["Content-Type"] = "application/json"
  }

  if (auth) {
    const token = await getClientJwtToken()

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error
    }

    throw new ApiError(
      "Unable to reach the RentHub API. Please check your connection and try again.",
      0,
      "NETWORK_ERROR"
    )
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      (data && typeof data.message === "string" && data.message) ||
      `Request failed with status ${response.status}`

    throw new ApiError(message, response.status, data?.code)
  }

  return data as T
}

/** Builds a query string from a record, omitting empty values. */
export function buildQuery(
  params: Record<string, string | number | undefined | null>
) {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue
    search.set(key, String(value))
  }

  const query = search.toString()
  return query ? `?${query}` : ""
}
