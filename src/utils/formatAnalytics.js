export function formatFootfall(value) {
  if (value == null || Number.isNaN(Number(value))) {
    return '—'
  }
  return Number(value).toLocaleString()
}

export function formatDwellMinutes(avgDwellMinutes) {
  if (avgDwellMinutes == null || Number.isNaN(Number(avgDwellMinutes))) {
    return '—'
  }

  const totalSeconds = Math.max(0, Math.round(Number(avgDwellMinutes) * 60))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${String(minutes).padStart(2, '0')}min ${String(seconds).padStart(2, '0')}sec`
}

/**
 * Normalize API `local` labels for chart ticks (prefer HH:mm).
 */
export function formatLocalTick(local) {
  if (local == null) {
    return ''
  }

  const text = String(local)
  const timeMatch = text.match(/\b(\d{1,2}:\d{2})(?::\d{2})?\b/)
  if (timeMatch) {
    return timeMatch[1]
  }

  return text
}

export function sumDemographicCounts(buckets) {
  if (!Array.isArray(buckets) || buckets.length === 0) {
    return { male: 0, female: 0, total: 0 }
  }

  let male = 0
  let female = 0

  for (const bucket of buckets) {
    male += Number(bucket?.male) || 0
    female += Number(bucket?.female) || 0
  }

  return { male, female, total: male + female }
}

export function percentOf(part, total) {
  if (!total) {
    return 0
  }
  return Math.round((part / total) * 100)
}

/** Pass through friendly times; normalize ISO-like entry/exit values. */
export function formatEntryLocal(value) {
  if (value == null || value === '') {
    return null
  }

  const text = String(value).trim()
  if (!text) {
    return null
  }

  // Already looks like a wall-clock time (e.g. "11:05 AM" or "11:05").
  if (/^\d{1,2}:\d{2}(\s*[AP]M)?$/i.test(text)) {
    return text
  }

  const parsed = Date.parse(text)
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const timeMatch = text.match(/\b(\d{1,2}:\d{2})(?::\d{2})?(\s*[AP]M)?\b/i)
  if (timeMatch) {
    return `${timeMatch[1]}${timeMatch[2] || ''}`.trim()
  }

  return text
}

export function formatEntryDwellMinutes(dwellMinutes) {
  if (dwellMinutes == null || Number.isNaN(Number(dwellMinutes))) {
    return null
  }

  const totalMinutes = Math.max(0, Math.round(Number(dwellMinutes)))
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function formatGenderLabel(gender) {
  if (gender == null || gender === '') {
    return null
  }

  const text = String(gender).trim()
  if (!text) {
    return null
  }

  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
}
