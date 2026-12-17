/**
 * Simple in-memory dashboard caches (module scope survives page remounts).
 * Keys always include siteId + site-local day so cross-site/date leaks are impossible.
 */

const overviewCache = new Map()
const entryExitCache = new Map()
const overviewInflight = new Map()
const entryExitInflight = new Map()

export function makeOverviewCacheKey(siteId, dayKey) {
  return `overview:${siteId}:${dayKey}`
}

export function makeEntryExitCacheKey(siteId, dayKey, pageNumber, pageSize) {
  return `entry-exit:${siteId}:${dayKey}:${pageNumber}:${pageSize}`
}

export function getOverviewCache(key) {
  return overviewCache.get(key) ?? null
}

export function setOverviewCache(key, value) {
  overviewCache.set(key, value)
}

export function getEntryExitCache(key) {
  return entryExitCache.get(key) ?? null
}

export function setEntryExitCache(key, value) {
  entryExitCache.set(key, value)
}

/** Deduplicate concurrent fetches for the same cache key. */
export function runDeduped(inflightMap, key, factory) {
  const existing = inflightMap.get(key)
  if (existing) {
    return existing
  }

  const promise = Promise.resolve()
    .then(factory)
    .finally(() => {
      if (inflightMap.get(key) === promise) {
        inflightMap.delete(key)
      }
    })

  inflightMap.set(key, promise)
  return promise
}

export function runOverviewDeduped(key, factory) {
  return runDeduped(overviewInflight, key, factory)
}

export function runEntryExitDeduped(key, factory) {
  return runDeduped(entryExitInflight, key, factory)
}
