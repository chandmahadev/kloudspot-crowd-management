import highBadge from '../assets/high.png'
import lowBadge from '../assets/low.png'
import mediumBadge from '../assets/medium.png'

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/**
 * Format alert timestamp as "March 03 2025 10:12".
 * Accepts epoch ms, seconds, or ISO-like strings.
 */
export function formatAlertTimestamp(ts) {
  if (ts == null || ts === '') {
    return ''
  }

  let date
  if (typeof ts === 'number') {
    date = new Date(ts < 1e12 ? ts * 1000 : ts)
  } else if (typeof ts === 'string') {
    const numeric = Number(ts)
    if (!Number.isNaN(numeric) && ts.trim() !== '') {
      date = new Date(numeric < 1e12 ? numeric * 1000 : numeric)
    } else {
      date = new Date(ts)
    }
  } else {
    return ''
  }

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const month = MONTHS[date.getMonth()]
  const day = String(date.getDate()).padStart(2, '0')
  const year = date.getFullYear()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${month} ${day} ${year} ${hours}:${minutes}`
}

export function formatAlertTitle(personName, direction) {
  const name =
    typeof personName === 'string' && personName.trim()
      ? personName.trim()
      : 'Unknown'
  const raw =
    typeof direction === 'string' && direction.trim()
      ? direction.trim().toLowerCase()
      : ''
  const action = raw
    ? raw.charAt(0).toUpperCase() + raw.slice(1)
    : 'Event'

  return `${name} ${action}`
}

/** @returns {string | null} local badge asset, or null if missing/unknown */
export function getSeverityBadgeSrc(severity) {
  if (typeof severity !== 'string' || !severity.trim()) {
    return null
  }

  switch (severity.trim().toLowerCase()) {
    case 'high':
      return highBadge
    case 'medium':
      return mediumBadge
    case 'low':
      return lowBadge
    default:
      return null
  }
}
