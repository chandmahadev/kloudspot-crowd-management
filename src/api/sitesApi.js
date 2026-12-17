import axiosClient from './axiosClient'
import { getAuthToken } from '../utils/authStorage'

/**
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<Array<{ siteId: string, name: string, timezone?: string, city?: string, country?: string, zones?: unknown[] }>>}
 */
export async function fetchSites(options = {}) {
  const token = getAuthToken()

  if (!token) {
    throw new Error('Missing authentication token')
  }

  const response = await axiosClient.get('/api/sites', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal: options.signal,
  })

  const sites = response.data

  if (!Array.isArray(sites)) {
    throw new Error('Unexpected sites response format')
  }

  return sites
}
