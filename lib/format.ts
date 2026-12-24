const number = new Intl.NumberFormat("en-IN")
const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
})

// Indian grouping (3,85,000) is what buyers in Bangladesh read.
export const formatPrice = (taka: number) => `৳${number.format(taka)}`
export const formatDate = (value: string | Date) => date.format(new Date(value))

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("")

const dateTime = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
})
export const formatDateTime = (value: string | Date) =>
  dateTime.format(new Date(value))

const month = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  timeZone: "UTC",
})
const longMonth = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})
// The API sends months as "2026-12".
export const formatMonth = (value: string) => month.format(new Date(value))
export const formatLongMonth = (value: string) =>
  longMonth.format(new Date(value))

const compact = new Intl.NumberFormat("en", { notation: "compact" })
export const formatCompact = (value: number) => compact.format(value)
export const formatCount = (value: number) => number.format(value)

// The last characters are enough to tell orders apart in a table.
export const shortId = (id: string) => id.slice(-8).toUpperCase()
