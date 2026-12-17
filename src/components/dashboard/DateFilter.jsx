import { useEffect, useId, useRef, useState } from 'react'
import calendarIcon from '../../assets/Leading Icon.png'
import { formatSelectedDayLabel } from '../../utils/siteDayRange'

function isCompleteDayKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

/**
 * Uncontrolled date input while open — avoids Chrome rewriting partial day
 * keystrokes (e.g. typing "17" → "01"). Commits on blur, Enter, outside click,
 * or Jump to Today.
 */
function DateFilter({
  selectedDayKey,
  todayKey,
  onChange,
  disabled = false,
  minDayKey,
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const panelId = useId()
  const committedRef = useRef(false)
  // Remount the input when opening so defaultValue matches the current selection.
  const [inputResetKey, setInputResetKey] = useState(0)

  const label = formatSelectedDayLabel(selectedDayKey, todayKey)
  const maxDay = todayKey || undefined
  const minDay = minDayKey || undefined

  function readInputValue() {
    return inputRef.current?.value || ''
  }

  function commitDate(next) {
    if (!isCompleteDayKey(next)) {
      return false
    }
    if (maxDay && next > maxDay) {
      return false
    }
    if (minDay && next < minDay) {
      return false
    }
    if (committedRef.current) {
      return true
    }
    committedRef.current = true
    if (next !== selectedDayKey) {
      onChange?.(next)
    }
    setOpen(false)
    return true
  }

  useEffect(() => {
    if (!open) {
      return undefined
    }

    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        commitDate(readInputValue())
        setOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, selectedDayKey, maxDay, minDay, onChange])

  useEffect(() => {
    if (!open) {
      return undefined
    }
    committedRef.current = false
    inputRef.current?.focus()
    return undefined
  }, [open, inputResetKey])

  function openPanel() {
    if (disabled || !selectedDayKey) {
      return
    }
    committedRef.current = false
    setInputResetKey((key) => key + 1)
    setOpen(true)
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        disabled={disabled || !selectedDayKey}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label="Select date"
        onClick={() => {
          if (open) {
            setOpen(false)
          } else {
            openPanel()
          }
        }}
        className="inline-flex items-center gap-2 rounded-full border border-[#D7DDE2] bg-white px-3.5 py-1.5 text-sm text-[#2C3238] shadow-sm transition-colors hover:bg-[#F7F9FA] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <img
          src={calendarIcon}
          alt=""
          className="h-4 w-4 object-contain brightness-0"
        />
        {label}
      </button>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label="Choose a date"
          className="absolute top-[calc(100%+8px)] right-0 z-30 w-[min(240px,calc(100vw-1.5rem))] rounded-xl border border-[#E7EBEE] bg-white p-3 shadow-[0_8px_24px_rgba(16,24,40,0.12)]"
        >
          <label className="mb-2 block text-xs font-medium text-[#6B757E]">
            Date
          </label>
          <input
            key={inputResetKey}
            ref={inputRef}
            type="date"
            defaultValue={selectedDayKey || ''}
            min={minDay}
            max={maxDay}
            className="h-10 w-full rounded-lg border border-[#D7DDE2] px-3 text-sm text-[#2C3238] outline-none focus:border-[#009490]"
            onBlur={() => {
              commitDate(readInputValue())
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commitDate(readInputValue())
              }
            }}
          />
          {todayKey ? (
            <button
              type="button"
              className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-[#1B4B4A] hover:bg-[#F2F7F7]"
              onMouseDown={(event) => {
                event.preventDefault()
              }}
              onClick={() => {
                if (inputRef.current) {
                  inputRef.current.value = todayKey
                }
                commitDate(todayKey)
              }}
            >
              Jump to Today
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default DateFilter
