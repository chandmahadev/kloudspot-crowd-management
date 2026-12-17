import axios from 'axios'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { fetchSites } from '../api/sitesApi'
import AlertsPanel from '../components/dashboard/AlertsPanel'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import { useDashboardSocket } from '../hooks/useDashboardSocket'
import { disconnectDashboardSocket } from '../socket/socketClient'
import { resetSocketStore } from '../socket/socketStore'
import {
  getSiteDayRangeUtc,
  getSiteLocalDayKey,
} from '../utils/siteDayRange'

function getSitesErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Unable to reach the server. Please check your connection and try again.'
    }
    if (error.response.status === 401) {
      return 'Your session expired. Please log in again.'
    }
    return 'Something went wrong while loading sites. Please try again.'
  }

  if (error instanceof Error && error.message === 'Missing authentication token') {
    return 'Your session expired. Please log in again.'
  }

  return 'Something went wrong while loading sites. Please try again.'
}

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [alertsPanelOpen, setAlertsPanelOpen] = useState(false)
  const [sites, setSites] = useState([])
  const [sitesStatus, setSitesStatus] = useState('loading')
  const [sitesError, setSitesError] = useState('')
  const [selectedSiteId, setSelectedSiteId] = useState(null)
  /** Shared YYYY-MM-DD calendar day across Overview + Crowd Entries. */
  const [selectedDayKey, setSelectedDayKey] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useDashboardSocket()

  const loadSites = useCallback(async (signal) => {
    setSitesStatus('loading')
    setSitesError('')

    try {
      const list = await fetchSites({ signal })
      if (signal?.aborted) {
        return
      }

      setSites(list)
      setSitesStatus('success')
      setSelectedSiteId((current) => {
        if (current && list.some((site) => site.siteId === current)) {
          return current
        }
        return list[0]?.siteId ?? null
      })
    } catch (error) {
      if (signal?.aborted || axios.isCancel?.(error) || error?.code === 'ERR_CANCELED') {
        return
      }
      setSites([])
      setSelectedSiteId(null)
      setSitesStatus('error')
      setSitesError(getSitesErrorMessage(error))
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadSites(controller.signal)
    return () => controller.abort()
  }, [loadSites, reloadKey])

  const selectedSite = useMemo(
    () => sites.find((site) => site.siteId === selectedSiteId) ?? null,
    [sites, selectedSiteId],
  )

  // Default to the selected site's local "today". Keep the calendar date when the
  // site changes; reinterpret that date in the new site's timezone downstream.
  useEffect(() => {
    if (!selectedSite?.timezone) {
      return
    }
    setSelectedDayKey((prev) => {
      if (prev) {
        return prev
      }
      return getSiteLocalDayKey(selectedSite.timezone)
    })
  }, [selectedSite?.timezone, selectedSite?.siteId])

  const todayKey = useMemo(() => {
    if (!selectedSite?.timezone) {
      return null
    }
    return getSiteLocalDayKey(selectedSite.timezone)
  }, [selectedSite?.timezone])

  const selectedDayRange = useMemo(() => {
    if (!selectedSite?.timezone || !selectedDayKey) {
      return null
    }
    return getSiteDayRangeUtc(selectedSite.timezone, selectedDayKey)
  }, [selectedSite?.timezone, selectedDayKey])

  const handleSelectDay = useCallback(
    (dayKey) => {
      if (typeof dayKey !== 'string' || !dayKey) {
        return
      }
      // Clamp to site-local today (no future dates).
      const capped =
        todayKey && dayKey > todayKey ? todayKey : dayKey
      setSelectedDayKey(capped)
    },
    [todayKey],
  )

  const outletContext = useMemo(
    () => ({
      sites,
      selectedSite,
      selectedSiteId,
      sitesStatus,
      sitesError,
      selectedDayKey,
      todayKey,
      selectedDayRange,
      setSelectedDayKey: handleSelectDay,
    }),
    [
      sites,
      selectedSite,
      selectedSiteId,
      sitesStatus,
      sitesError,
      selectedDayKey,
      todayKey,
      selectedDayRange,
      handleSelectDay,
    ],
  )

  function handleSelectSite(site) {
    if (!site?.siteId) {
      return
    }
    setSelectedSiteId(site.siteId)
  }

  function handleLogoutCleanup() {
    disconnectDashboardSocket()
    resetSocketStore()
  }

  return (
    <div className="flex min-h-svh bg-[#F2F5F7] text-[#2b3035]">
      <DashboardSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        onLogout={handleLogoutCleanup}
      />

      {sidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          onMenuClick={() => setSidebarOpen(true)}
          sites={sites}
          sitesStatus={sitesStatus}
          sitesError={sitesError}
          selectedSiteId={selectedSiteId}
          onSelectSite={handleSelectSite}
          onRetrySites={() => setReloadKey((key) => key + 1)}
          alertsPanelOpen={alertsPanelOpen}
          onNotificationsClick={() => setAlertsPanelOpen(true)}
        />
        <div className="flex-1 overflow-x-hidden overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
          <Outlet context={outletContext} />
        </div>
      </div>

      <AlertsPanel
        open={alertsPanelOpen}
        onClose={() => setAlertsPanelOpen(false)}
      />
    </div>
  )
}

export default DashboardLayout
