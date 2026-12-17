import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import liveBadge from '../../assets/live.png'
import { formatLocalTick } from '../../utils/formatAnalytics'

function OccupancyChartCard({ status = 'idle', buckets = [], error = '' }) {
  const chartData = Array.isArray(buckets) ? buckets : []
  const hasData = chartData.length > 0
  const isLoading = status === 'loading'
  const isRefreshing = status === 'refreshing'
  const hasError = status === 'error'

  let overlayMessage = ''
  if (isLoading && !hasData) {
    overlayMessage = 'Loading occupancy…'
  } else if (hasError && !hasData) {
    overlayMessage = error || 'Unable to load occupancy data.'
  } else if (!hasData && !isRefreshing) {
    overlayMessage = 'No occupancy data for today.'
  }

  return (
    <section
      className={[
        'rounded-xl border border-[#E7EBEE] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5',
        isRefreshing ? 'opacity-[0.92]' : '',
      ].join(' ')}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <h3 className="text-base font-semibold text-[#1F2933]">
          Overall Occupancy
        </h3>
        <div className="flex items-center gap-2 text-xs text-[#6B757E]">
          {isRefreshing ? <span>Updating…</span> : null}
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#5BA8A4]" />
          Occupancy
        </div>
      </div>

      <div className="relative h-[220px] w-full min-w-0 sm:h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 16, right: 8, left: 0, bottom: 8 }}
          >
            <defs>
              <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5BA8A4" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#5BA8A4" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#EEF1F3" vertical={false} />
            <XAxis
              dataKey="local"
              tickFormatter={formatLocalTick}
              tick={{ fill: '#8A949C', fontSize: 11 }}
              axisLine={{ stroke: '#E7EBEE' }}
              tickLine={false}
              minTickGap={24}
              label={{
                value: 'Time',
                position: 'insideBottom',
                offset: -2,
                fill: '#8A949C',
                fontSize: 11,
              }}
            />
            <YAxis
              tick={{ fill: '#8A949C', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              label={{
                value: 'Count',
                angle: -90,
                position: 'insideLeft',
                fill: '#8A949C',
                fontSize: 11,
              }}
            />
            <Tooltip
              labelFormatter={(label) => formatLocalTick(label)}
              formatter={(value) => [value, 'Occupancy']}
              contentStyle={{
                borderRadius: 8,
                border: '1px solid #E7EBEE',
                fontSize: 12,
              }}
            />
            {hasData ? (
              <Area
                type="monotone"
                dataKey="avg"
                stroke="#5BA8A4"
                strokeWidth={2}
                fill="url(#occupancyFill)"
                isAnimationActive={false}
              />
            ) : null}
          </AreaChart>
        </ResponsiveContainer>

        {hasData ? (
          <div className="pointer-events-none absolute top-3 right-8 flex flex-col items-center">
            <img
              src={liveBadge}
              alt="LIVE"
              className="h-8 w-auto object-contain"
            />
            <div className="mt-1 h-[180px] border-l border-dashed border-[#E25B5B]" />
          </div>
        ) : null}

        {overlayMessage ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p
              className={[
                'rounded-md bg-white/85 px-3 py-1.5 text-sm',
                hasError ? 'text-[#C4564C]' : 'text-[#8A949C]',
              ].join(' ')}
            >
              {overlayMessage}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default OccupancyChartCard
