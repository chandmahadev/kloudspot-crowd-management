import locationPin from '../../assets/location 01.png'
import {
  formatAlertTimestamp,
  formatAlertTitle,
  getSeverityBadgeSrc,
} from '../../utils/formatAlert'

function AlertCard({ alert, highlighted = false }) {
  const timestamp = formatAlertTimestamp(alert?.ts)
  const title = formatAlertTitle(alert?.personName, alert?.direction)
  const zoneName =
    typeof alert?.zoneName === 'string' && alert.zoneName.trim()
      ? alert.zoneName.trim()
      : '—'
  const severitySrc = getSeverityBadgeSrc(alert?.severity)

  return (
    <article
      className={[
        'rounded-xl border px-3.5 py-3',
        highlighted
          ? 'border-transparent bg-[#CEF2F1]'
          : 'border-[#E3E3E3] bg-white',
      ].join(' ')}
    >
      {timestamp ? (
        <p className="text-[12px] leading-snug text-[#768888]">{timestamp}</p>
      ) : null}

      <h3 className="mt-1 text-[15px] font-semibold leading-snug text-[#1F2933]">
        {title}
      </h3>

      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-[13px] text-[#768888]">
          <img
            src={locationPin}
            alt=""
            className="h-3.5 w-3.5 shrink-0 object-contain"
          />
          <span className="truncate">{zoneName}</span>
        </div>

        {severitySrc ? (
          <img
            src={severitySrc}
            alt={String(alert.severity)}
            className="h-[22px] w-auto shrink-0 object-contain"
          />
        ) : null}
      </div>
    </article>
  )
}

export default AlertCard
