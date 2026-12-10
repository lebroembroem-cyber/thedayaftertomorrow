
import { FieldError } from '@/components/site/FieldError'
import { placesLabel } from '@/lib/format'
import { cn } from '@/lib/utils'

export type SlotChoice = {
  id: number
  label: string
  placesLeft: number
}

type SlotPickerProps = {
  slots: SlotChoice[]
  selected?: string
  error?: string
}

export function SlotPicker({ slots, selected, error }: SlotPickerProps) {
  return (
    <fieldset
      id="timeSlot"
      tabIndex={-1}
      aria-describedby={error ? 'timeSlot-error' : undefined}
      className="grid min-w-0 scroll-mt-6 gap-3"
    >
      <legend className="mb-3 text-base font-semibold">
        Preferred Arrival Window{' '}
        <span className="font-normal text-ink-soft">
          (required)
        </span>
      </legend>

      {error && <FieldError id="timeSlot-error">{error}</FieldError>}

      <ul className="grid gap-3 sm:grid-cols-2">
        {slots.map((slot) => {
          const full = slot.placesLeft <= 0

          return (
            <li key={slot.id} className="grid">
              <label
                className={cn(
                  'flex min-h-11 cursor-pointer items-start gap-3 rounded-control border-[1.5px] border-ink bg-canvas px-4 py-3',
                  'has-checked:border-2 has-checked:bg-mint-wash',
                  'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid',
                  error && 'border-2 bg-error-wash',
                  'has-disabled:cursor-not-allowed has-disabled:border-dashed has-disabled:bg-canvas has-disabled:text-ink-soft',
                )}
              >
                <input
                  type="radio"
                  name="timeSlot"
                  value={slot.id}
                  className="mt-1 size-5 shrink-0 accent-ink"
                  defaultChecked={selected === String(slot.id)}
                  disabled={full}
                  required
                />

                <span className="grid">
                  <span className="font-semibold">
                    {slot.label}
                  </span>

                  <span
                    className={full ? 'font-semibold' : 'text-ink-soft'}
                  >
                    {full
                      ? 'Arrival Window Full'
                      : placesLabel(slot.placesLeft)}
                  </span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}
