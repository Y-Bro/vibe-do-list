import { useState, type KeyboardEvent } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

const MAX_TAG = 40

interface TagInputProps {
  tags: string[]
  onChange: (tags: string[]) => void
}

/** Chip-style tag editor. Type and press Enter or comma to add; Backspace on
 *  an empty field removes the last tag. Tags are de-duplicated. */
export function TagInput({ tags, onChange }: TagInputProps) {
  const [draft, setDraft] = useState('')

  function add(raw: string) {
    const tag = raw.trim().slice(0, MAX_TAG)
    if (!tag || tags.includes(tag)) return
    onChange([...tags, tag])
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add(draft)
      setDraft('')
    } else if (e.key === 'Backspace' && !draft && tags.length) {
      onChange(tags.slice(0, -1))
    }
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2 rounded-2xl bg-white/[0.04] px-3 py-2',
        'ring-1 ring-white/10 transition-[box-shadow] duration-300',
        'focus-within:ring-violet-400/40',
      )}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] py-0.5 pr-1 pl-2 text-xs text-zinc-300"
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove tag ${tag}`}
            onClick={() => onChange(tags.filter((t) => t !== tag))}
            className="rounded-md p-0.5 text-zinc-500 outline-none transition-colors duration-150 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-violet-400/60"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => {
          if (draft.trim()) {
            add(draft)
            setDraft('')
          }
        }}
        maxLength={MAX_TAG}
        placeholder={tags.length ? '' : 'Add tags…'}
        aria-label="Add a tag"
        className="min-w-[6rem] flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 outline-none"
      />
    </div>
  )
}
