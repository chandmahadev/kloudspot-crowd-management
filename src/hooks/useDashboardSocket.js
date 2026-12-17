import { useEffect } from 'react'
import {
  disconnectDashboardSocket,
  getDashboardSocket,
} from '../socket/socketClient'
import {
  pushSocketAlert,
  resetSocketStore,
  setLiveOccupancyForSite,
  setSocketConnectionStatus,
} from '../socket/socketStore'

function isLiveOccupancyPayload(payload) {
  return (
    payload &&
    typeof payload === 'object' &&
    typeof payload.siteId === 'string' &&
    typeof payload.siteOccupancy === 'number'
  )
}

function isAlertPayload(payload) {
  return payload && typeof payload === 'object' && typeof payload.siteId === 'string'
}

/**
 * Shared dashboard Socket.IO connection → socketStore.
 * Live state stays out of layout/Outlet context.
 */
export function useDashboardSocket() {
  useEffect(() => {
    const socket = getDashboardSocket()
    if (!socket) {
      setSocketConnectionStatus('error')
      return undefined
    }

    const handleConnect = () => {
      setSocketConnectionStatus('connected')
    }

    const handleDisconnect = () => {
      setSocketConnectionStatus('disconnected')
    }

    const handleConnectError = () => {
      // Do not log error details that might include auth material.
      setSocketConnectionStatus('error')
    }

    const handleLiveOccupancy = (payload) => {
      if (!isLiveOccupancyPayload(payload)) {
        return
      }

      setLiveOccupancyForSite({
        siteId: payload.siteId,
        siteOccupancy: payload.siteOccupancy,
        zoneId: payload.zoneId,
        zoneOccupancy: payload.zoneOccupancy,
        genderCount: payload.genderCount,
        ts: payload.ts,
      })
    }

    const handleAlert = (payload) => {
      if (!isAlertPayload(payload)) {
        return
      }

      pushSocketAlert({
        ts: payload.ts,
        eventId: payload.eventId,
        direction: payload.direction,
        personName: payload.personName,
        gender: payload.gender,
        zoneName: payload.zoneName,
        zoneId: payload.zoneId,
        siteName: payload.siteName,
        siteId: payload.siteId,
        personId: payload.personId,
        severity: payload.severity,
      })
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)
    socket.on('live_occupancy', handleLiveOccupancy)
    socket.on('alert', handleAlert)

    if (socket.connected) {
      setSocketConnectionStatus('connected')
    } else {
      setSocketConnectionStatus('connecting')
      if (socket.disconnected) {
        socket.connect()
      }
    }

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.off('live_occupancy', handleLiveOccupancy)
      socket.off('alert', handleAlert)
      disconnectDashboardSocket()
      resetSocketStore()
    }
  }, [])
}
