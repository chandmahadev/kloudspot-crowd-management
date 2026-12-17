import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import femaleIcon from '../../assets/female-icon.png'
import maleIcon from '../../assets/male-icon.png'
import {
  formatLocalTick,
  percentOf,
  sumDemographicCounts,
} from '../../utils/formatAnalytics'

const MALE_COLOR = '#3F8F8B'
const FEMALE_COLOR = '#A8D4D1'
const PLACEHOLDER_COLOR = '#E5EBEF'

function DemographicsSection({ status = 'idle', buckets = [], error = '' }) {
  const series = Array.isArray(buckets) ? buckets : []
  const hasSeries = series.length > 0
  const isLoading = status === 'loading'
  const isRefreshing = status === 'refreshing'
  const hasError = status === 'error'

  const { male, female, total } = sumDemographicCounts(series)
  const malePct = percentOf(male, total)
  const femalePct = percentOf(female, total)

  const donutData =
    total > 0
      ? [
          { name: 'Male', value: male },
          { name: 'Female', value: female },
        ]
      : [{ name: 'placeholder', value: 1 }]

  const hasDonut = total > 0

  let overlayMessage = ''
  if (isLoading && !hasSeries) {
    overlayMessage = 'Loading demographics…'
  } else if (hasError && !hasSeries) {
    overlayMessage = error || 'Unable to load demographics data.'
  } else if (!hasSeries && !isRefreshing) {
    overlayMessage = 'No demographics data for today.'
  }

  return (
    <section className="mt-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold text-[#1F2933]">Demographics</h2>
        {isRefreshing ? (
          <span className="text-xs font-medium text-[#8A949C]">Updating…</span>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
        <article className="rounded-xl border border-[#E7EBEE] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
          <h3 className="text-sm font-semibold text-[#1F2933]">
            Chart of Demographics
          </h3>

          <div className="relative mx-auto mt-4 h-[200px] w-full max-w-[260px] min-w-0 sm:h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={68}
                  outerRadius={92}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {donutData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={
                        hasDonut
                          ? index === 0
                            ? MALE_COLOR
                            : FEMALE_COLOR
                          : PLACEHOLDER_COLOR
                      }
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs text-[#8A949C]">Total Crowd</span>
              <span className="text-lg font-semibold text-[#1F2933]">
                {isLoading || hasError || !hasDonut ? '—' : '100%'}
              </span>
            </div>

            {(isLoading && !hasDonut) ||
            (hasError && !hasDonut) ||
            (!hasSeries && !isLoading && !isRefreshing) ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full">
                <p
                  className={[
                    'rounded-md bg-white/90 px-2 py-1 text-center text-xs',
                    hasError ? 'text-[#C4564C]' : 'text-[#8A949C]',
                  ].join(' ')}
                >
                  {isLoading
                    ? 'Loading…'
                    : hasError
                      ? 'Unavailable'
                      : 'No data'}
                </p>
              </div>
            ) : null}
          </div>

          <div className="mt-4 flex items-center justify-center gap-8 text-sm text-[#4A5560]">
            <div className="flex items-center gap-2">
              <img src={maleIcon} alt="" className="h-6 w-auto object-contain" />
              <span>
                {hasDonut ? `${malePct}%` : '—'} Males
              </span>
            </div>
            <div className="flex items-center gap-2">
              <img
                src={femaleIcon}
                alt=""
                className="h-6 w-auto object-contain"
              />
              <span>
                {hasDonut ? `${femalePct}%` : '—'} Females
              </span>
            </div>
          </div>
        </article>

        <article className="min-w-0 rounded-xl border border-[#E7EBEE] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <h3 className="text-sm font-semibold text-[#1F2933]">
              Demographics Analysis
            </h3>
            <div className="flex items-center gap-4 text-xs text-[#6B757E]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#6B757E]" />
                Male
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#5BA8A4]" />
                Female
              </span>
            </div>
          </div>

          <div className="relative h-[220px] w-full min-w-0 sm:h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={series}
                margin={{ top: 12, right: 8, left: 0, bottom: 8 }}
              >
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
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E7EBEE',
                    fontSize: 12,
                  }}
                />
                {hasSeries ? (
                  <>
                    <Area
                      type="monotone"
                      dataKey="male"
                      stroke="#6B757E"
                      fill="#6B757E"
                      fillOpacity={0.08}
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="female"
                      stroke="#5BA8A4"
                      fill="#5BA8A4"
                      fillOpacity={0.12}
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                  </>
                ) : null}
              </AreaChart>
            </ResponsiveContainer>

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
        </article>
      </div>
    </section>
  )
}

export default DemographicsSection
