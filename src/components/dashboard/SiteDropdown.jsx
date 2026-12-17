import { useEffect, useId, useRef, useState } from 'react'
import chevronIcon from '../../assets/arrow-right-01.png'
import locationIcon from '../../assets/element.png'

function SiteDropdown({
  sites,
  status,
  error,
  selectedSiteId,
  onSelectSite,
  onRetry,
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const listId = useId()

  const selectedSite = sites.find((site) => site.siteId === selectedSiteId)
  const isLoading = status === 'loading'
  const hasError = status === 'error'

  let label = 'Select site'
  if (isLoading) {
    label = 'Loading sites…'
  } else if (hasError) {
    label = 'Unable to load sites'
  } else if (selectedSite?.name) {
    label = selectedSite.name
  }

  useEffect(() => {
    if (!open) {
      return undefined
    }

    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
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
  }, [open])

  const canOpen = !isLoading && (hasError || sites.length > 0)

  return (
    <div className="relative min-w-0" ref={rootRef}>
      <button
        type="button"
        className="flex max-w-[140px] items-center gap-1.5 rounded-full border border-[#D7DDE2] px-2.5 py-1.5 text-left text-[#2C3238] transition-colors hover:bg-[#F7F9FA] disabled:cursor-wait disabled:opacity-80 sm:max-w-[200px] sm:gap-2 sm:px-3 md:max-w-[240px] lg:max-w-[260px]"
        aria-label="Select site"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        data-site-id={selectedSiteId ?? ''}
        disabled={isLoading}
        onClick={() => {
          if (canOpen) {
            setOpen((prev) => !prev)
          }
        }}
      >
        <img
          src={locationIcon}
          alt=""
          className="h-3.5 w-3.5 shrink-0 object-contain opacity-80"
        />
        <span
          className={[
            'truncate text-sm',
            hasError ? 'text-[#C4564C]' : '',
          ].join(' ')}
        >
          {label}
        </span>
        <img
          src={chevronIcon}
          alt=""
          className={[
            'ml-auto h-3 w-3 shrink-0 object-contain opacity-70 transition-transform',
            open ? 'rotate-180' : '',
          ].join(' ')}
        />
      </button>

      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-label="Sites"
          className="absolute top-[calc(100%+6px)] left-0 z-50 w-[min(320px,calc(100vw-1.5rem))] min-w-[12rem] max-w-[min(320px,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-[#E7EBEE] bg-white py-1 shadow-[0_8px_24px_rgba(16,24,40,0.12)]"
        >
          {hasError ? (
            <div className="px-3 py-3 text-sm text-[#4A5560]">
              <p className="text-[#C4564C]">
                {error || 'Could not load sites. Please try again.'}
              </p>
              {onRetry ? (
                <button
                  type="button"
                  className="mt-2 text-sm font-medium text-[#1B4B4A] underline-offset-2 hover:underline"
                  onClick={() => {
                    setOpen(false)
                    onRetry()
                  }}
                >
                  Retry
                </button>
              ) : null}
            </div>
          ) : sites.length === 0 ? (
            <p className="px-3 py-3 text-sm text-[#8A949C]">No sites available.</p>
          ) : (
            sites.map((site) => {
              const isSelected = site.siteId === selectedSiteId
              return (
                <button
                  key={site.siteId}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={[
                    'flex w-full items-center px-3 py-2.5 text-left text-sm transition-colors',
                    isSelected
                      ? 'bg-[#F2F7F7] font-medium text-[#1B4B4A]'
                      : 'text-[#2C3238] hover:bg-[#F7F9FA]',
                  ].join(' ')}
                  onClick={() => {
                    onSelectSite(site)
                    setOpen(false)
                  }}
                >
                  <span className="truncate">{site.name}</span>
                </button>
              )
            })
          )}
        </div>
      ) : null}

      {hasError && !open ? (
        <p className="absolute top-[calc(100%+4px)] left-0 whitespace-nowrap text-[11px] text-[#C4564C]">
          {error || 'Could not load sites.'}
          {onRetry ? (
            <>
              {' '}
              <button
                type="button"
                className="font-medium underline-offset-2 hover:underline"
                onClick={onRetry}
              >
                Retry
              </button>
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  )
}

export default SiteDropdown
