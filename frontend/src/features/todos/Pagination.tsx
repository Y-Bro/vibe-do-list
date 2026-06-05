import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface PaginationProps {
  total: number
  limit: number
  offset: number
  onOffsetChange: (offset: number) => void
}

/** Offset/limit pager. Hidden when everything fits on one page. */
export function Pagination({
  total,
  limit,
  offset,
  onOffsetChange,
}: PaginationProps) {
  if (total <= limit) return null

  const from = offset + 1
  const to = Math.min(offset + limit, total)
  const canPrev = offset > 0
  const canNext = to < total

  return (
    <div className="flex items-center justify-between px-1">
      <p className="text-xs text-zinc-500">
        <span className="tnum">
          {from}–{to}
        </span>{' '}
        of <span className="tnum">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous page"
          disabled={!canPrev}
          onClick={() => onOffsetChange(Math.max(0, offset - limit))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next page"
          disabled={!canNext}
          onClick={() => onOffsetChange(offset + limit)}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
