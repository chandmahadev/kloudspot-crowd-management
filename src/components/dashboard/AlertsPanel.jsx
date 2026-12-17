import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { useSocketAlerts } from '../../socket/socketStore'
import AlertCard from './AlertCard'

function AlertsPanel({ open, onClose }) {
  const alerts = useSocketAlerts()
  const titleId = useId()
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) {
      return undefined
    }

    closeRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) {
    return null
  }

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-40 bg-black/20"
        aria-label="Close alerts panel"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="fixed inset-y-0 right-0 z-50 flex w-[min(100vw,320px)] flex-col border-l border-[#E4E8EB] bg-white shadow-[-8px_0_24px_rgba(16,24,40,0.08)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-4">
          <h2
            id={titleId}
            className="text-[20px] font-semibold tracking-tight text-[#1F2933]"
          >
            Alerts
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#2C3238] transition-colors hover:bg-[#F3F5F6]"
            aria-label="Close alerts"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
          {alerts.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#768888]">
              No alerts yet
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {alerts.map((alert, index) => {
                const key =
                  alert?.eventId != null
                    ? String(alert.eventId)
                    : `${alert?.ts ?? 't'}-${alert?.personId ?? index}-${index}`

                return (
                  <li key={key}>
                    <AlertCard alert={alert} highlighted={index === 0} />
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </aside>
    </>
  )
}

export default AlertsPanel
