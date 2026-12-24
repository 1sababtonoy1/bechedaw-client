import { authClient } from "@/lib/auth-client"

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001"
).replace(/\/+$/, "")

export type FieldIssue = { field: string; message: string }
export type PageMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
}
export type ApiResult<T, M = undefined> = {
  data: T
  meta: M
  message?: string
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly issues: FieldIssue[] = []
  ) {
    super(message)
  }
}

// The JWT stays in memory. The BetterAuth session cookie is what survives a
// refresh, and it can always be exchanged for a new token.
let cached: { token: string; expiresAt: number } | null = null
let pending: Promise<string | null> | null = null

export function clearToken() {
  cached = null
}

function expiryOf(token: string) {
  const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
  return JSON.parse(atob(payload)).exp * 1000
}

async function getToken() {
  if (cached && cached.expiresAt - Date.now() > 30_000) return cached.token
  // Requests that start together share one token request.
  pending ??= authClient
    .token()
    .then(({ data }) => {
      cached = data?.token
        ? { token: data.token, expiresAt: expiryOf(data.token) }
        : null
      return cached?.token ?? null
    })
    .finally(() => {
      pending = null
    })
  return pending
}

type Query = Record<string, string | number | boolean | undefined | null>
type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  query?: Query
  auth?: boolean
  signal?: AbortSignal
}

function buildUrl(path: string, query: Query = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value))
    }
  }
  const search = params.toString()
  return `${API_URL}/api${path}${search ? `?${search}` : ""}`
}

async function send(path: string, options: RequestOptions) {
  const { method = "GET", body, query, auth = true, signal } = options
  const headers = new Headers()
  if (auth) {
    const token = await getToken()
    if (token) headers.set("Authorization", `Bearer ${token}`)
  }
  const isForm = body instanceof FormData
  if (body !== undefined && !isForm) {
    headers.set("Content-Type", "application/json")
  }
  return fetch(buildUrl(path, query), {
    method,
    headers,
    signal,
    body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
  })
}

// Calls the Express API. Use auth: false for public data, so visitors do not
// wait for a token they cannot get.
export async function api<T, M = undefined>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiResult<T, M>> {
  let response: Response
  try {
    response = await send(path, options)
    if (response.status === 401 && cached) {
      clearToken()
      response = await send(path, options)
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error
    }
    throw new ApiError(
      "Bechedaw cannot be reached. Check your connection and try again.",
      0
    )
  }

  if (response.status === 204) {
    return { data: undefined as T, meta: undefined as M }
  }
  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.success) {
    throw new ApiError(
      result?.message ?? "Something went wrong. Please try again.",
      response.status,
      result?.errors
    )
  }
  return result
}

// For files that only this account may open, such as identity documents.
export async function apiFile(path: string) {
  const response = await send(path, {}).catch(() => null)
  if (!response?.ok) {
    throw new ApiError(
      "The file could not be opened. Please try again.",
      response?.status ?? 0
    )
  }
  return response.blob()
}

export const errorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "Something went wrong. Please try again."

export async function uploadImage(file: File) {
  const form = new FormData()
  form.set("image", file)
  const { data } = await api<{ url: string }>("/uploads/image", {
    method: "POST",
    body: form,
  })
  return data.url
}
