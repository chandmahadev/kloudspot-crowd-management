import { io } from 'socket.io-client'
import { getAuthToken } from '../utils/authStorage'

export const SOCKET_SERVER_URL = 'https://hiring-dev.internal.kloudspot.com'

/** @type {import('socket.io-client').Socket | null} */
let socketInstance = null

/**
 * Returns a shared Socket.IO client for the authenticated dashboard.
 * Creates the connection once; subsequent calls reuse the same instance.
 * Never logs the JWT.
 */
export function getDashboardSocket() {
  const token = getAuthToken()
  if (!token) {
    return null
  }

  if (socketInstance) {
    // Keep auth in sync for reconnection attempts without recreating the socket.
    socketInstance.auth = { token }
    return socketInstance
  }

  socketInstance = io(SOCKET_SERVER_URL, {
    auth: { token },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    timeout: 20000,
  })

  return socketInstance
}

export function disconnectDashboardSocket() {
  if (!socketInstance) {
    return
  }

  const socket = socketInstance
  socketInstance = null
  socket.removeAllListeners()
  socket.disconnect()
}
