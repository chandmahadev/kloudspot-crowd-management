import axiosClient from './axiosClient'
import { getAuthToken } from '../utils/authStorage'

function authConfig(signal) {
  const token = getAuthToken()
  if (!token) {
    throw new Error('Missing authentication token')
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal,
  }
}

function analyticsBody({ siteId, fromUtc, toUtc }) {
  return { siteId, fromUtc, toUtc }
}

/**
 * @param {{ siteId: string, fromUtc: number, toUtc: number, signal?: AbortSignal }} params
 */
export async function fetchFootfall({ siteId, fromUtc, toUtc, signal }) {
  const response = await axiosClient.post(
    '/api/analytics/footfall',
    analyticsBody({ siteId, fromUtc, toUtc }),
    authConfig(signal),
  )
  return response.data
}

/**
 * @param {{ siteId: string, fromUtc: number, toUtc: number, signal?: AbortSignal }} params
 */
export async function fetchDwell({ siteId, fromUtc, toUtc, signal }) {
  const response = await axiosClient.post(
    '/api/analytics/dwell',
    analyticsBody({ siteId, fromUtc, toUtc }),
    authConfig(signal),
  )
  return response.data
}

/**
 * @param {{ siteId: string, fromUtc: number, toUtc: number, signal?: AbortSignal }} params
 */
export async function fetchOccupancy({ siteId, fromUtc, toUtc, signal }) {
  const response = await axiosClient.post(
    '/api/analytics/occupancy',
    analyticsBody({ siteId, fromUtc, toUtc }),
    authConfig(signal),
  )
  return response.data
}

/**
 * @param {{ siteId: string, fromUtc: number, toUtc: number, signal?: AbortSignal }} params
 */
export async function fetchDemographics({ siteId, fromUtc, toUtc, signal }) {
  const response = await axiosClient.post(
    '/api/analytics/demographics',
    analyticsBody({ siteId, fromUtc, toUtc }),
    authConfig(signal),
  )
  return response.data
}

/**
 * @param {{
 *   siteId: string,
 *   fromUtc: number,
 *   toUtc: number,
 *   pageSize: number,
 *   pageNumber: number,
 *   signal?: AbortSignal,
 * }} params
 */
export async function fetchEntryExit({
  siteId,
  fromUtc,
  toUtc,
  pageSize,
  pageNumber,
  signal,
}) {
  const response = await axiosClient.post(
    '/api/analytics/entry-exit',
    {
      siteId,
      fromUtc,
      toUtc,
      pageSize,
      pageNumber,
    },
    authConfig(signal),
  )
  return response.data
}
