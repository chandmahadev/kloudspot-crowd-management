import axios from 'axios'
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { fetchEntryExit } from '../api/analyticsApi'
import DateFilter from '../components/dashboard/DateFilter'
import CrowdEntriesTable from '../components/crowd-entries/CrowdEntriesTable'
import Pagination from '../components/crowd-entries/Pagination'
import {
  getEntryExitCache,
  makeEntryExitCacheKey,
  runEntryExitDeduped,
  setEntryExitCache,
} from '../utils/dashboardCache'
import {
  formatEntriesEmptyDayPhrase,
  getSiteDayRangeUtc,
} from '../utils/siteDayRange'

const DEFAULT_PAGE_SIZE = 10

function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Unable to reach the server. Please try again.'
    }
    if (error.response.status === 401) {
      return 'Your session expired. Please log in again.'
    }
    return 'Something went wrong while loading crowd entries.'
  }

  if (error instanceof Error && error.message === 'Missing authentication token') {
    return 'Your session expired. Please log in again.'
  }

  return 'Something went wrong while loading crowd entries.'
}

function isCanceled(error) {
  return (
    axios.isCancel?.(error) ||
    error?.code === 'ERR_CANCELED' ||
    error?.name === 'CanceledError' ||
    error?.name === 'AbortError'
  )
}

function emptyEntryExit(pageNumber, pageSize) {
  return {
    records: [],
    totalRecords: 0,
    totalPages: 0,
    pageNumber,
    pageSize,
  }
}

function CrowdEntriesPage() {
  const {
    selectedSite,
    selectedSiteId,
    sitesStatus,
    selectedDayKey,
    todayKey,
    setSelectedDayKey,
  } = useOutletContext()

  const [pageSize] = useState(DEFAULT_PAGE_SIZE)
  const [query, setQuery] = useState({
    siteId: null,
    dayKey: null,
    pageNumber: 1,
  })
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [entryExit, setEntryExit] = useState(
    emptyEntryExit(1, DEFAULT_PAGE_SIZE),
  )

  useEffect(() => {
    if (!selectedSiteId || !selectedDayKey) {
      setQuery({ siteId: null, dayKey: null, pageNumber: 1 })
      return
    }

    setQuery((prev) => {
      if (prev.siteId === selectedSiteId && prev.dayKey === selectedDayKey) {
        return prev
      }
      return {
        siteId: selectedSiteId,
        dayKey: selectedDayKey,
        pageNumber: 1,
      }
    })
  }, [selectedSiteId, selectedDayKey])

  useEffect(() => {
    if (
      !query.siteId ||
      !query.dayKey ||
      !selectedSite?.siteId ||
      query.siteId !== selectedSite.siteId ||
      query.dayKey !== selectedDayKey
    ) {
      setStatus(sitesStatus === 'loading' ? 'loading' : 'idle')
      setError('')
      setEntryExit(emptyEntryExit(1, pageSize))
      return undefined
    }

    let cancelled = false
    const dayKey = query.dayKey
    const cacheKey = makeEntryExitCacheKey(
      query.siteId,
      dayKey,
      query.pageNumber,
      pageSize,
    )
    const cached = getEntryExitCache(cacheKey)

    if (cached) {
      setEntryExit({
        records: Array.isArray(cached.records) ? cached.records : [],
        totalRecords: Number(cached.totalRecords) || 0,
        totalPages: Number(cached.totalPages) || 0,
        pageNumber: Number(cached.pageNumber) || query.pageNumber,
        pageSize: Number(cached.pageSize) || pageSize,
      })
      setStatus('refreshing')
      setError('')
    } else {
      setStatus('loading')
      setError('')
      // Clear rows only when there is no cache for this site/day/page.
      setEntryExit(emptyEntryExit(query.pageNumber, pageSize))
    }

    const { fromUtc, toUtc } = getSiteDayRangeUtc(
      selectedSite.timezone,
      dayKey,
    )

    ;(async () => {
      try {
        const data = await runEntryExitDeduped(cacheKey, () =>
          fetchEntryExit({
            siteId: query.siteId,
            fromUtc,
            toUtc,
            pageSize,
            pageNumber: query.pageNumber,
          }),
        )

        if (cancelled) {
          return
        }

        const next = {
          records: Array.isArray(data?.records) ? data.records : [],
          totalRecords: Number(data?.totalRecords) || 0,
          totalPages: Number(data?.totalPages) || 0,
          pageNumber: Number(data?.pageNumber) || query.pageNumber,
          pageSize: Number(data?.pageSize) || pageSize,
        }

        setEntryExitCache(cacheKey, next)
        setEntryExit(next)
        setStatus('success')
        setError('')
      } catch (err) {
        if (cancelled || isCanceled(err)) {
          return
        }

        setStatus('error')
        setError(getErrorMessage(err))
        if (!cached) {
          setEntryExit(emptyEntryExit(query.pageNumber, pageSize))
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [
    query.siteId,
    query.dayKey,
    query.pageNumber,
    pageSize,
    selectedSite?.siteId,
    selectedSite?.timezone,
    selectedDayKey,
    // sitesStatus intentionally omitted — avoids refetch when sites settle.
  ])

  function handlePageChange(nextPage) {
    setQuery((prev) => {
      if (!prev.siteId || nextPage === prev.pageNumber) {
        return prev
      }
      return { ...prev, pageNumber: nextPage }
    })
  }

  const waitingForSite =
    sitesStatus === 'loading' || (!selectedSite && sitesStatus !== 'error')
  const tableStatus = waitingForSite && status !== 'refreshing' && !entryExit.records.length
    ? 'loading'
    : status
  const paginationDisabled =
    tableStatus === 'loading' ||
    entryExit.totalPages <= 0 ||
    (status === 'error' && entryExit.totalPages <= 0)
  const emptyMessage = `No crowd entries for ${formatEntriesEmptyDayPhrase(
    selectedDayKey,
    todayKey,
  )}.`

  return (
    <div className="mx-auto w-full max-w-[1280px] pb-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
          <h1 className="text-[24px] font-semibold tracking-tight text-[#1F2933] sm:text-[28px]">
            Crowd Entries
          </h1>
          {status === 'refreshing' ? (
            <span className="text-xs font-medium text-[#8A949C]">Updating…</span>
          ) : null}
        </div>
        <DateFilter
          selectedDayKey={selectedDayKey}
          todayKey={todayKey}
          onChange={setSelectedDayKey}
          disabled={waitingForSite}
        />
      </div>

      <section
        className={[
          'overflow-hidden rounded-xl border border-[#E7EBEE] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]',
          status === 'refreshing' ? 'opacity-[0.92]' : '',
        ].join(' ')}
      >
        <CrowdEntriesTable
          records={entryExit.records}
          status={tableStatus}
          error={error}
          emptyMessage={emptyMessage}
        />
        <div className="border-t border-[#EAECEF] px-3 sm:px-4">
          <Pagination
            pageNumber={entryExit.pageNumber || query.pageNumber}
            totalPages={entryExit.totalPages}
            onPageChange={handlePageChange}
            disabled={paginationDisabled}
          />
        </div>
      </section>
    </div>
  )
}

export default CrowdEntriesPage
