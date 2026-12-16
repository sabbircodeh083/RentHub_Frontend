const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatCurrency(value: number | null | undefined) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return "$0"
  return currencyFormatter.format(amount)
}

/** Formats an ISO timestamp as "12 Mar 2026". */
export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

/** Formats an ISO timestamp as "12 Mar 2026, 4:30 PM". */
export function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

/** "2026-03-12" → "12 Mar 2026" without timezone drift. */
export function formatDateOnly(value: string | null | undefined) {
  if (!value) return "—"
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date)
}

/** Today's date (`YYYY-MM-DD`) in Asia/Dhaka, matching backend booking rules. */
export function todayDhaka() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(
    new Date()
  )
}

/** Adds `days` to a `YYYY-MM-DD` string and returns a new date string. */
export function addDays(dateString: string, days: number) {
  const date = new Date(`${dateString}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** Inclusive rental duration in the equipment's billing unit. */
export function calculateRentalUnits(
  startDate: string,
  endDate: string,
  rentalType: string
) {
  if (!startDate || !endDate) return 0

  const start = new Date(`${startDate}T00:00:00Z`).getTime()
  const end = new Date(`${endDate}T00:00:00Z`).getTime()

  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0

  const days = Math.floor((end - start) / 86_400_000) + 1

  if (rentalType === "Weekly") return Math.ceil(days / 7)
  if (rentalType === "Monthly") return Math.ceil(days / 30)
  return days
}

export function calculateTotalAmount(
  rentalPrice: number,
  units: number,
  quantity: number
) {
  if (!Number.isFinite(rentalPrice) || units <= 0 || quantity <= 0) return 0
  return Math.round(rentalPrice * units * quantity * 100) / 100
}

/** "pending" | "confirmed" → "Pending" | "Confirmed". */
export function titleCase(value: string | null | undefined) {
  if (!value) return "—"
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function initials(name: string | null | undefined) {
  if (!name) return "RH"
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

/** Compact summary of the duration units, e.g. "3 days". */
export function formatRentalUnits(units: number, rentalType: string) {
  if (rentalType === "Weekly") return `${units} week${units === 1 ? "" : "s"}`
  if (rentalType === "Monthly") return `${units} month${units === 1 ? "" : "s"}`
  return `${units} day${units === 1 ? "" : "s"}`
}
