import { format, formatDistance } from "date-fns"

export const formatDate = (date: string | Date, pattern = "MMM dd, yyyy") => {
  return format(new Date(date), pattern)
}

export const formatDateTime = (date: string | Date) => {
  return format(new Date(date), "MMM dd, yyyy HH:mm")
}

export const formatTime = (date: string | Date) => {
  return format(new Date(date), "HH:mm")
}

export const formatRelativeTime = (date: string | Date) => {
  return formatDistance(new Date(date), new Date(), { addSuffix: true })
}

export const formatCurrency = (amount: number, currency = "USD") => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount)
}

export const formatHours = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}
