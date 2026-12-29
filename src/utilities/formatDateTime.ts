export const formatDateTime = (timestamp: string): string => {
  const now = new Date()
  let date = now
  if (timestamp) date = new Date(timestamp)
  const months = date.getMonth()
  const days = date.getDate()
  // const hours = date.getHours();
  // const minutes = date.getMinutes();
  // const seconds = date.getSeconds();

  const MM = months + 1 < 10 ? `0${months + 1}` : months + 1
  const DD = days < 10 ? `0${days}` : days
  const YYYY = date.getFullYear()
  // const AMPM = hours < 12 ? 'AM' : 'PM';
  // const HH = hours > 12 ? hours - 12 : hours;
  // const MinMin = (minutes < 10) ? `0${minutes}` : minutes;
  // const SS = (seconds < 10) ? `0${seconds}` : seconds;

  return `${MM}/${DD}/${YYYY}`
}

/**
 * Formats an ISO date string as a concise localized Month + Year
 * (e.g. "Jan 2026" in EN, "Ene 2026" in ES) using UTC so midnight-UTC
 * dates never shift back a month in negative timezone offsets.
 */
export const formatMonthYear = (
  timestamp?: string | null,
  locale: string = 'en',
): string | null => {
  if (!timestamp) return null
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return null

  const intlLocale = locale === 'es' ? 'es-ES' : 'en-US'
  const formatted = new Intl.DateTimeFormat(intlLocale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)

  return formatted.replace(/\./g, '')
}
