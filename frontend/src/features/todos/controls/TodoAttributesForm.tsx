import { PrioritySelect } from './PrioritySelect'
import { TagInput } from './TagInput'
import { DateField } from './DateField'
import type { TodoDraft } from './draft'

interface TodoAttributesFormProps {
  idPrefix: string
  draft: TodoDraft
  onChange: (draft: TodoDraft) => void
}

export function TodoAttributesForm({
  idPrefix,
  draft,
  onChange,
}: TodoAttributesFormProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <DateField
          id={`${idPrefix}-due`}
          label="Due"
          value={draft.dueAt}
          onChange={(dueAt) => onChange({ ...draft, dueAt })}
        />
        <DateField
          id={`${idPrefix}-remind`}
          label="Remind (stored only)"
          value={draft.remindAt}
          onChange={(remindAt) => onChange({ ...draft, remindAt })}
        />
      </div>

      <div className="space-y-1.5">
        <span className="text-xs text-zinc-400">Priority</span>
        <div>
          <PrioritySelect
            value={draft.priority}
            onChange={(priority) => onChange({ ...draft, priority })}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs text-zinc-400">Tags</span>
        <TagInput
          tags={draft.tags}
          onChange={(tags) => onChange({ ...draft, tags })}
        />
      </div>
    </div>
  )
}
