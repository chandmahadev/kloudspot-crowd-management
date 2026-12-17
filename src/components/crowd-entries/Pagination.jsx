import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Page tokens from backend totalPages (no client-side record slicing).
 * @returns {Array<number | 'ellipsis'>}
 */
export function getPaginationItems(pageNumber, totalPages) {
  const total = Math.max(0, Number(totalPages) || 0)
  const current = Math.min(Math.max(1, Number(pageNumber) || 1), Math.max(total, 1))

  if (total <= 0) {
    return [1]
  }

  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const items = []
  const push = (value) => {
    if (items[items.length - 1] !== value) {
      items.push(value)
    }
  }

  push(1)

  if (current > 3) {
    push('ellipsis')
  }

  for (let page = current - 1; page <= current + 1; page += 1) {
    if (page > 1 && page < total) {
      push(page)
    }
  }

  if (current < total - 2) {
    push('ellipsis')
  }

  push(total)

  return items
}

function Pagination({
  pageNumber = 1,
  totalPages = 0,
  onPageChange,
  disabled = false,
}) {
  const total = Math.max(0, Number(totalPages) || 0)
  const current = Math.min(Math.max(1, Number(pageNumber) || 1), Math.max(total, 1))
  const items = getPaginationItems(current, total)
  const canGoPrev = !disabled && total > 0 && current > 1
  const canGoNext = !disabled && total > 0 && current < total

  function goTo(page) {
    if (disabled || page < 1 || (total > 0 && page > total) || page === current) {
      return
    }
    onPageChange?.(page)
  }

  return (
    <nav
      className="flex items-center justify-center gap-1.5 pt-5 pb-1"
      aria-label="Pagination"
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={!canGoPrev}
        onClick={() => goTo(current - 1)}
        className="flex h-8 w-8 items-center justify-center rounded-md text-[#6B757E] transition-colors hover:bg-[#F3F5F6] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ChevronLeft size={18} strokeWidth={1.75} />
      </button>

      {items.map((item, index) => {
        if (item === 'ellipsis') {
          return (
            <span
              key={`ellipsis-${index}`}
              className="flex h-8 min-w-8 items-center justify-center rounded-md border border-[#E4E8EB] bg-[#F7F9FA] px-2 text-sm text-[#8A949C]"
              aria-hidden
            >
              …
            </span>
          )
        }

        const isActive = item === current

        return (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={isActive ? 'page' : undefined}
            disabled={disabled || total <= 0}
            onClick={() => goTo(item)}
            className={[
              'relative flex h-8 min-w-8 items-center justify-center px-2 text-sm transition-colors',
              isActive
                ? 'font-semibold text-[#1B4B4A]'
                : 'text-[#6B757E] hover:text-[#2C3238]',
              disabled || total <= 0 ? 'cursor-default' : '',
            ].join(' ')}
          >
            {item}
            {isActive ? (
              <span className="absolute inset-x-1.5 bottom-0.5 h-[2px] rounded-full bg-[#009490]" />
            ) : null}
          </button>
        )
      })}

      <button
        type="button"
        aria-label="Next page"
        disabled={!canGoNext}
        onClick={() => goTo(current + 1)}
        className="flex h-8 w-8 items-center justify-center rounded-md text-[#6B757E] transition-colors hover:bg-[#F3F5F6] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ChevronRight size={18} strokeWidth={1.75} />
      </button>
    </nav>
  )
}

export default Pagination
