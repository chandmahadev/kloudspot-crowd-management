/** Calendar/clock parts for an instant in an IANA timezone. */
function getZonedParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const map = {}
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value
    }
  }

  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
  }
}

/**
 * Convert a wall-clock date/time in `timeZone` to UTC epoch milliseconds.
 */
function zonedLocalToUtcMs(
  timeZone,
  year,
  month,
  day,
  hour = 0,
  minute = 0,
  second = 0,
  millisecond = 0,
) {
  let utcMs = Date.UTC(year, month - 1, day, hour, minute, second, millisecond)

  // Iterate to correct timezone offset (handles DST edges).
  for (let i = 0; i < 3; i += 1) {
    const parts = getZonedParts(new Date(utcMs), timeZone)
    const asIfUtc = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      millisecond,
    )
    const desired = Date.UTC(
      year,
      month - 1,
      day,
      hour,
      minute,
      second,
      millisecond,
    )
    const delta = desired - asIfUtc
    if (delta === 0) {
      break
    }
    utcMs += delta
  }

  return utcMs
}

function addCalendarDays(year, month, day, daysToAdd) {
  const utc = new Date(Date.UTC(year, month - 1, day + daysToAdd))
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  }
}

/**
 * Calendar day key (YYYY-MM-DD) for a site timezone — used for cache keys.
 * @param {string} timeZone
 * @param {Date} [referenceDate]
 */
export function getSiteLocalDayKey(timeZone, referenceDate = new Date()) {
  const tz =
    typeof timeZone === 'string' && timeZone.trim() ? timeZone.trim() : 'UTC'
  const { year, month, day } = getZonedParts(referenceDate, tz)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/**
 * @param {string} dayKey YYYY-MM-DD
 * @returns {{ year: number, month: number, day: number } | null}
 */
export function parseDayKey(dayKey) {
  if (typeof dayKey !== 'string') {
    return null
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey.trim())
  if (!match) {
    return null
  }
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null
  }
  return { year, month, day }
}

/**
 * Local calendar day bounds in a site timezone, as UTC epoch ms (inclusive).
 * @param {string} timeZone
 * @param {string} dayKey YYYY-MM-DD interpreted in `timeZone`
 * @returns {{ fromUtc: number, toUtc: number }}
 */
export function getSiteDayRangeUtc(timeZone, dayKey) {
  const tz =
    typeof timeZone === 'string' && timeZone.trim() ? timeZone.trim() : 'UTC'
  const parsed = parseDayKey(dayKey)
  if (!parsed) {
    return getSiteTodayRangeUtc(tz)
  }

  const { year, month, day } = parsed
  const fromUtc = zonedLocalToUtcMs(tz, year, month, day, 0, 0, 0, 0)
  const next = addCalendarDays(year, month, day, 1)
  const nextMidnight = zonedLocalToUtcMs(
    tz,
    next.year,
    next.month,
    next.day,
    0,
    0,
    0,
    0,
  )
  const toUtc = nextMidnight - 1

  return { fromUtc, toUtc }
}

/**
 * Today's local day for a site timezone, as UTC epoch ms bounds (inclusive).
 * @param {string} timeZone IANA timezone from the site (e.g. Asia/Dubai)
 * @param {Date} [referenceDate]
 * @returns {{ fromUtc: number, toUtc: number }}
 */
export function getSiteTodayRangeUtc(timeZone, referenceDate = new Date()) {
  const tz =
    typeof timeZone === 'string' && timeZone.trim() ? timeZone.trim() : 'UTC'
  const dayKey = getSiteLocalDayKey(tz, referenceDate)
  return getSiteDayRangeUtc(tz, dayKey)
}

export function formatSelectedDayLabel(dayKey, todayKey) {
  if (!dayKey) {
    return 'Today'
  }
  if (dayKey === todayKey) {
    return 'Today'
  }

  const parsed = parseDayKey(dayKey)
  if (!parsed) {
    return dayKey
  }

  const utcDate = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))
  return utcDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** Empty-state day phrase: "today" or "December 1, 2026". */
export function formatEntriesEmptyDayPhrase(dayKey, todayKey) {
  if (!dayKey || dayKey === todayKey) {
    return 'today'
  }

  const parsed = parseDayKey(dayKey)
  if (!parsed) {
    return dayKey
  }

  const utcDate = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))
  return utcDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
