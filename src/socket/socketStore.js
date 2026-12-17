import { useCallback, useSyncExternalStore } from 'react'

export const MAX_SOCKET_ALERTS = 100

/** @type {'idle' | 'connecting' | 'connected' | 'disconnected' | 'error'} */
let connectionStatus = 'idle'

/** @type {Record<string, object>} */
let occupancyBySiteId = Object.create(null)

/** @type {object[]} */
let alerts = []

const occupancyListeners = new Set()
const alertListeners = new Set()

/** Stable per-site snapshots for useSyncExternalStore. */
const liveOccupancySnapCache = new Map()

let alertsSnapshot = alerts

function emitOccupancy() {
  for (const listener of occupancyListeners) {
    listener()
  }
}

function emitAlerts() {
  for (const listener of alertListeners) {
    listener()
  }
}

function liveOccupancyCacheKey(siteId) {
  const occ = siteId ? occupancyBySiteId[siteId] : null
  return [
    siteId ?? '',
    connectionStatus,
    occ?.ts ?? '',
    occ?.siteOccupancy ?? '',
    occ?.zoneId ?? '',
    occ?.zoneOccupancy ?? '',
  ].join('|')
}

/** Occupancy + connection status only (not alerts). */
export function subscribeOccupancy(listener) {
  occupancyListeners.add(listener)
  return () => occupancyListeners.delete(listener)
}

/** Alert history only (not occupancy). */
export function subscribeAlerts(listener) {
  alertListeners.add(listener)
  return () => alertListeners.delete(listener)
}

export function getConnectionStatus() {
  return connectionStatus
}

export function getOccupancyBySiteId() {
  return occupancyBySiteId
}

export function getAlerts() {
  return alertsSnapshot
}

/**
 * Stable snapshot: { connectionStatus, liveOccupancy } for a site.
 * Same reference when that site's occupancy and connection status are unchanged,
 * even if another site's occupancy was updated.
 */
export function getLiveOccupancySnapshot(siteId) {
  const key = liveOccupancyCacheKey(siteId)
  const cached = liveOccupancySnapCache.get(siteId ?? '')
  if (cached && cached.__key === key) {
    return cached
  }

  const liveOccupancy = siteId ? (occupancyBySiteId[siteId] ?? null) : null
  const snapshot = {
    __key: key,
    connectionStatus,
    liveOccupancy,
  }
  liveOccupancySnapCache.set(siteId ?? '', snapshot)
  return snapshot
}

export function setSocketConnectionStatus(status) {
  if (connectionStatus === status) {
    return
  }
  connectionStatus = status
  liveOccupancySnapCache.clear()
  emitOccupancy()
}

export function setLiveOccupancyForSite(entry) {
  if (!entry?.siteId) {
    return
  }

  const prev = occupancyBySiteId[entry.siteId]
  if (
    prev &&
    prev.siteOccupancy === entry.siteOccupancy &&
    prev.ts === entry.ts &&
    prev.zoneId === entry.zoneId &&
    prev.zoneOccupancy === entry.zoneOccupancy
  ) {
    return
  }

  occupancyBySiteId = {
    ...occupancyBySiteId,
    [entry.siteId]: entry,
  }
  // Drop only this site's cached snapshot; others stay stable for bailout.
  liveOccupancySnapCache.delete(entry.siteId)
  emitOccupancy()
}

export function pushSocketAlert(alert) {
  if (!alert) {
    return
  }

  alerts = [alert, ...alerts].slice(0, MAX_SOCKET_ALERTS)
  alertsSnapshot = alerts
  emitAlerts()
}

export function resetSocketStore() {
  connectionStatus = 'idle'
  occupancyBySiteId = Object.create(null)
  alerts = []
  alertsSnapshot = alerts
  liveOccupancySnapCache.clear()
  emitOccupancy()
  emitAlerts()
}

export function useLiveOccupancy(siteId) {
  const subscribe = useCallback((listener) => subscribeOccupancy(listener), [])
  const getSnapshot = useCallback(
    () => getLiveOccupancySnapshot(siteId),
    [siteId],
  )

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function useSocketAlerts() {
  return useSyncExternalStore(subscribeAlerts, getAlerts, getAlerts)
}
