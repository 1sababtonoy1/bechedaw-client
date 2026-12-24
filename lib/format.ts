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
