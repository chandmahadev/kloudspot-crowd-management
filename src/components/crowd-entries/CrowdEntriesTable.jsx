import {
  formatEntryDwellMinutes,
  formatEntryLocal,
  formatGenderLabel,
} from '../../utils/formatAnalytics'
import PersonAvatar from './PersonAvatar'

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'sex', label: 'Sex' },
  { key: 'entry', label: 'Entry' },
  { key: 'exit', label: 'Exit' },
  { key: 'dwellTime', label: 'Dwell Time' },
]

function displayValue(value) {
  if (value == null || value === '') {
    return '--'
  }
  return value
}

function mapRecord(record) {
  return {
    personId: record.personId,
    name: record.personName ?? null,
    gender: record.gender ?? null,
    sex: formatGenderLabel(record.gender),
    entry: formatEntryLocal(record.entryLocal),
    exit: formatEntryLocal(record.exitLocal),
    dwellTime: formatEntryDwellMinutes(record.dwellMinutes),
  }
}

function CrowdEntriesTable({
  records = [],
  status = 'idle',
  error = '',
  emptyMessage,
}) {
  const rows = (Array.isArray(records) ? records : []).map(mapRecord)
  const hasRows = rows.length > 0
  const isLoading = status === 'loading'
  const isRefreshing = status === 'refreshing'
  const hasError = status === 'error'

  let bodyMessage = emptyMessage || 'No crowd entries for today.'
  if (isLoading && !hasRows) {
    bodyMessage = 'Loading crowd entries…'
  } else if (hasError && !hasRows) {
    bodyMessage = error || 'Unable to load crowd entries. Please try again.'
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm sm:min-w-[640px]">
        <thead>
          <tr className="bg-[#F3F5F7]">
            {COLUMNS.map((column) => (
              <th
                key={column.key}
                scope="col"
                className="px-3 py-3 text-[13px] font-semibold tracking-wide text-[#6B757E] sm:px-5 sm:py-3.5"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hasRows ? (
            rows.map((record, index) => {
              const key = record.personId
                ? `${record.personId}-${record.entry ?? index}`
                : `row-${index}`

              return (
                <tr
                  key={key}
                  className="border-t border-[#EAECEF] bg-white text-[#2C3238]"
                >
                  <td className="px-3 py-3 sm:px-5 sm:py-3.5">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                      <PersonAvatar gender={record.gender} name={record.name} />
                      <span className="truncate font-medium">
                        {displayValue(record.name)}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap sm:px-5 sm:py-3.5">
                    {displayValue(record.sex)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap sm:px-5 sm:py-3.5">
                    {displayValue(record.entry)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap sm:px-5 sm:py-3.5">
                    {displayValue(record.exit)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap sm:px-5 sm:py-3.5">
                    {displayValue(record.dwellTime)}
                  </td>
                </tr>
              )
            })
          ) : (
            <tr>
              <td
                colSpan={COLUMNS.length}
                className={[
                  'border-t border-[#EAECEF] px-5 py-16 text-center text-sm',
                  hasError ? 'text-[#C4564C]' : 'text-[#8A949C]',
                ].join(' ')}
              >
                {bodyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default CrowdEntriesTable
