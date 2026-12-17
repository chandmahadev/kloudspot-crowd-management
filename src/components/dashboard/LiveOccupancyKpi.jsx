import trendUp from '../../assets/up.png'
import { useLiveOccupancy } from '../../socket/socketStore'
import { formatFootfall } from '../../utils/formatAnalytics'
import KpiCard from './KpiCard'

/**
 * Isolated Live Occupancy KPI — the only Overview piece that re-renders on
 * live_occupancy / connection status store updates.
 */
function LiveOccupancyKpi({ selectedSiteId }) {
  const { liveOccupancy, connectionStatus } = useLiveOccupancy(selectedSiteId)

  const hasLiveOccupancy =
    liveOccupancy != null && typeof liveOccupancy.siteOccupancy === 'number'

  const liveOccupancyValue = hasLiveOccupancy
    ? formatFootfall(liveOccupancy.siteOccupancy)
    : '—'

  let liveOccupancyTrend = 'Awaiting live data'
  if (connectionStatus === 'connecting') {
    liveOccupancyTrend = 'Connecting…'
  } else if (connectionStatus === 'error') {
    liveOccupancyTrend = 'Connection issue'
  } else if (connectionStatus === 'disconnected') {
    liveOccupancyTrend = 'Reconnecting…'
  } else if (hasLiveOccupancy) {
    liveOccupancyTrend = 'Live'
  }

  return (
    <KpiCard
      title="Live Occupancy"
      value={liveOccupancyValue}
      trendIcon={trendUp}
      trendTone={hasLiveOccupancy ? 'up' : 'neutral'}
      trendText={liveOccupancyTrend}
    />
  )
}

export default LiveOccupancyKpi
