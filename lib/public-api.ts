import "server-only"

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001"
).replace(/\/+$/, "")

export type PublicResult<T> =
  | { status: "found"; data: T }
  | { status: "missing" }
  // The API could not be asked. The browser will try again.
  | { status: "unknown" }

// Lets server pages show the not-found page and a proper title. The content
// itself is loaded in the browser.
export async function fetchPublic<T>(path: string): Promise<PublicResult<T>> {
  try {
    const response = await fetch(`${API_URL}/api${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    })
    if (response.status === 404 || response.status === 400) {
      return { status: "missing" }
    }
    if (!response.ok) return { status: "unknown" }
    return { status: "found", data: (await response.json()).data }
  } catch {
    return { status: "unknown" }
  }
}
