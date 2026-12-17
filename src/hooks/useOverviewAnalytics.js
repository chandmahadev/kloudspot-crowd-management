import axios from 'axios'
import { useEffect, useState } from 'react'
import {
  fetchDemographics,
  fetchDwell,
  fetchFootfall,
  fetchOccupancy,
} from '../api/analyticsApi'
import {
  getOverviewCache,
  makeOverviewCacheKey,
  runOverviewDeduped,
  setOverviewCache,
} from '../utils/dashboardCache'
import { getSiteDayRangeUtc } from '../utils/siteDayRange'

function isCanceled(error) {
  return (
    axios.isCancel?.(error) ||
    error?.code === 'ERR_CANCELED' ||
    error?.name === 'CanceledError' ||
    error?.name === 'AbortError'
  )
}

function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Unable to reach the server. Please try again.'
    }
    if (error.response.status === 401) {
      return 'Your session expired. Please log in again.'
    }
    return 'Something went wrong while loading analytics.'
  }

  if (error instanceof Error && error.message === 'Missing authentication token') {
    return 'Your session expired. Please log in again.'
  }

  return 'Something went wrong while loading analytics.'
}

function createMetricState(overrides = {}) {
  return {
    status: 'idle',
    data: null,
    error: '',
    ...overrides,
  }
}

function metricFromCache(cachedValue) {
  if (cachedValue == null) {
    return createMetricState({ status: 'loading' })
  }
  return createMetricState({
    status: 'refreshing',
    data: cachedValue,
    error: '',
  })
}

function applySettledMetric(result, previousData) {
  if (result.status === 'fulfilled') {
    return createMetricState({
      status: 'success',
      data: result.value,
      error: '',
    })
  }

  if (isCanceled(result.reason)) {
    return null
  }

  if (previousData != null) {
    return createMetricState({
      status: 'error',
      data: previousData,
      error: getErrorMessage(result.reason),
    })
  }

  return createMetricState({
    status: 'error',
    data: null,
    error: getErrorMessage(result.reason),
  })
}

/**
 * Loads Overview analytics for the shared selected calendar day in the site TZ.
 * Module cache key: siteId + dayKey. Stale-while-revalidate on revisit.
 */
export function useOverviewAnalytics(selectedSite, selectedDayKey) {
  const [footfall, setFootfall] = useState(createMetricState)
  const [dwell, setDwell] = useState(createMetricState)
  const [occupancy, setOccupancy] = useState(createMetricState)
  const [demographics, setDemographics] = useState(createMetricState)

  useEffect(() => {
    if (!selectedSite?.siteId || !selectedDayKey) {
      setFootfall(createMetricState())
      setDwell(createMetricState())
      setOccupancy(createMetricState())
      setDemographics(createMetricState())
      return undefined
    }

    let cancelled = false
    const { siteId, timezone } = selectedSite
    const dayKey = selectedDayKey
    const cacheKey = makeOverviewCacheKey(siteId, dayKey)
    const cached = getOverviewCache(cacheKey)

    setFootfall(metricFromCache(cached?.footfall))
    setDwell(metricFromCache(cached?.dwell))
    setOccupancy(metricFromCache(cached?.occupancy))
    setDemographics(metricFromCache(cached?.demographics))

    const { fromUtc, toUtc } = getSiteDayRangeUtc(timezone, dayKey)
    // Shared in-flight request omits AbortSignal so Strict Mode remounts can reuse it.
    // `cancelled` still prevents stale setState for a superseded site/date/effect.
    const request = { siteId, fromUtc, toUtc }

    ;(async () => {
      try {
        const results = await runOverviewDeduped(cacheKey, () =>
          Promise.allSettled([
            fetchFootfall(request),
            fetchDwell(request),
            fetchOccupancy(request),
            fetchDemographics(request),
          ]),
        )

        if (cancelled) {
          return
        }

        const [footfallResult, dwellResult, occupancyResult, demographicsResult] =
          results

        const nextFootfall = applySettledMetric(
          footfallResult,
          cached?.footfall ?? null,
        )
        const nextDwell = applySettledMetric(dwellResult, cached?.dwell ?? null)
        const nextOccupancy = applySettledMetric(
          occupancyResult,
          cached?.occupancy ?? null,
        )
        const nextDemographics = applySettledMetric(
          demographicsResult,
          cached?.demographics ?? null,
        )

        if (nextFootfall) setFootfall(nextFootfall)
        if (nextDwell) setDwell(nextDwell)
        if (nextOccupancy) setOccupancy(nextOccupancy)
        if (nextDemographics) setDemographics(nextDemographics)

        const nextCache = {
          footfall:
            footfallResult.status === 'fulfilled'
              ? footfallResult.value
              : (cached?.footfall ?? null),
          dwell:
            dwellResult.status === 'fulfilled'
              ? dwellResult.value
              : (cached?.dwell ?? null),
          occupancy:
            occupancyResult.status === 'fulfilled'
              ? occupancyResult.value
              : (cached?.occupancy ?? null),
          demographics:
            demographicsResult.status === 'fulfilled'
              ? demographicsResult.value
              : (cached?.demographics ?? null),
        }

        if (
          nextCache.footfall != null ||
          nextCache.dwell != null ||
          nextCache.occupancy != null ||
          nextCache.demographics != null
        ) {
          setOverviewCache(cacheKey, nextCache)
        }
      } catch (error) {
        if (cancelled || isCanceled(error)) {
          return
        }

        const message = getErrorMessage(error)
        setFootfall((prev) =>
          createMetricState({
            status: 'error',
            data: prev.data,
            error: message,
          }),
        )
        setDwell((prev) =>
          createMetricState({
            status: 'error',
            data: prev.data,
            error: message,
          }),
        )
        setOccupancy((prev) =>
          createMetricState({
            status: 'error',
            data: prev.data,
            error: message,
          }),
        )
        setDemographics((prev) =>
          createMetricState({
            status: 'error',
            data: prev.data,
            error: message,
          }),
        )
      }
    })()

    return () => {
      cancelled = true
    }
  }, [selectedSite?.siteId, selectedSite?.timezone, selectedDayKey])

  return { footfall, dwell, occupancy, demographics }
}
