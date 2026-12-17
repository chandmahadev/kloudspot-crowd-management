import { memo } from 'react'
import { useOutletContext } from 'react-router-dom'
import trendDown from '../assets/down.png'
import trendUp from '../assets/up.png'
import DateFilter from '../components/dashboard/DateFilter'
import DemographicsSection from '../components/dashboard/DemographicsSection'
import KpiCard from '../components/dashboard/KpiCard'
import LiveOccupancyKpi from '../components/dashboard/LiveOccupancyKpi'
import OccupancyChartCard from '../components/dashboard/OccupancyChartCard'
import { useOverviewAnalytics } from '../hooks/useOverviewAnalytics'
import {
  formatDwellMinutes,
  formatFootfall,
} from '../utils/formatAnalytics'

function hasMetricData(metric) {
  return metric?.data != null
}

function isMetricPending(metric) {
  return metric?.status === 'loading' || metric?.status === 'refreshing'
}

const MemoOccupancyChartCard = memo(OccupancyChartCard)
const MemoDemographicsSection = memo(DemographicsSection)

function OverviewPage() {
  const {
    selectedSite,
    selectedSiteId,
    sitesStatus,
    selectedDayKey,
    todayKey,
    setSelectedDayKey,
  } = useOutletContext()
  const { footfall, dwell, occupancy, demographics } = useOverviewAnalytics(
    selectedSite,
    selectedDayKey,
  )

  const waitingForSite =
    sitesStatus === 'loading' || (!selectedSite && sitesStatus !== 'error')
  const isToday = Boolean(selectedDayKey && todayKey && selectedDayKey === todayKey)
  const dayLabel = isToday ? 'Today' : 'Selected day'

  const footfallPending = waitingForSite || isMetricPending(footfall)
  const dwellPending = waitingForSite || isMetricPending(dwell)

  const footfallValue = hasMetricData(footfall)
    ? formatFootfall(footfall.data?.footfall)
    : footfallPending
      ? '…'
      : '—'

  const dwellValue = hasMetricData(dwell)
    ? formatDwellMinutes(dwell.data?.avgDwellMinutes)
    : dwellPending
      ? '…'
      : '—'

  const anyRefreshing =
    footfall.status === 'refreshing' ||
    dwell.status === 'refreshing' ||
    occupancy.status === 'refreshing' ||
    demographics.status === 'refreshing'

  const footfallTrend =
    footfall.status === 'error'
      ? footfall.error
      : footfall.status === 'refreshing'
        ? 'Updating…'
        : waitingForSite || footfall.status === 'loading'
          ? 'Loading…'
          : footfall.status === 'success' && footfall.data?.footfall == null
            ? `No footfall data for ${isToday ? 'today' : 'this day'}`
            : dayLabel

  const dwellTrend =
    dwell.status === 'error'
      ? dwell.error
      : dwell.status === 'refreshing'
        ? 'Updating…'
        : waitingForSite || dwell.status === 'loading'
          ? 'Loading…'
          : dwell.status === 'success' && dwell.data?.avgDwellMinutes == null
            ? `No dwell data for ${isToday ? 'today' : 'this day'}`
            : dayLabel

  const occupancyStatus = waitingForSite
    ? hasMetricData(occupancy)
      ? 'refreshing'
      : 'loading'
    : occupancy.status

  const demographicsStatus = waitingForSite
    ? hasMetricData(demographics)
      ? 'refreshing'
      : 'loading'
    : demographics.status

  return (
    <div className="mx-auto w-full max-w-[1280px] pb-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
          <h1 className="text-[24px] font-semibold tracking-tight text-[#1F2933] sm:text-[28px]">
            Overview
          </h1>
          {anyRefreshing ? (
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <LiveOccupancyKpi selectedSiteId={selectedSiteId} />
        <KpiCard
          title="Today's Footfall"
          value={footfallValue}
          trendIcon={footfall.status === 'error' ? trendDown : trendUp}
          trendTone={footfall.status === 'error' ? 'down' : 'neutral'}
          trendText={footfallTrend}
        />
        <KpiCard
          title="Avg Dwell Time"
          value={dwellValue}
          trendIcon={dwell.status === 'error' ? trendDown : trendUp}
          trendTone={dwell.status === 'error' ? 'down' : 'neutral'}
          trendText={dwellTrend}
        />
      </div>

      <div className="mt-4">
        <MemoOccupancyChartCard
          status={occupancyStatus}
          buckets={occupancy.data?.buckets}
          error={occupancy.error}
        />
      </div>

      <MemoDemographicsSection
        status={demographicsStatus}
        buckets={demographics.data?.buckets}
        error={demographics.error}
      />
    </div>
  )
}

export default OverviewPage
