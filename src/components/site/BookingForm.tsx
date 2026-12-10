
'use client'

import { unstable_rethrow } from 'next/navigation'
import { createContext, use, useActionState, useEffect, useRef } from 'react'
import { BookingProblem } from '@/components/site/BookingProblem'
import { BookingSubmitButton } from '@/components/site/BookingSubmitButton'
import { FieldError } from '@/components/site/FieldError'
import { Notice } from '@/components/site/Notice'
import { SlotPicker, type SlotChoice } from '@/components/site/SlotPicker'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { MADE_UP_DATA_NOTICE } from '@/content/thedayaftertomorrow'
import type { BookingField, BookingResult, BookingValues } from '@/tasks/book-slot/createBooking'
import { saveBooking } from '@/tasks/book-slot/saveBooking'
import { typedValues } from '@/tasks/book-slot/typedValues'

type BookingFormProps = {
  clinic: string
  slots: SlotChoice[]
  requestId: string
  member?: { name: string; email: string } | null
}

const EMPTY: BookingValues = {
  timeSlot: '',
  name: '',
  email: '',
  note: '',
}

export const SentValues = createContext<BookingValues>(EMPTY)

export function useSentValues(): BookingValues {
  return use(SentValues)
}

async function sendBooking(
  previous: BookingResult | null,
  formData: FormData,
): Promise<BookingResult> {
  try {
    return await saveBooking(previous, formData)
  } catch (error) {
    unstable_rethrow(error)

    console.error('The arrival registration request got no answer:', error)

    return {
      ok: false,
      lost: true,
      message: 'The server could not be reached.',
      values: typedValues(formData),
    }
  }
}

export function BookingForm(props: BookingFormProps) {
  const { clinic, slots, requestId, member } = props

  const [state, formAction] = useActionState(sendBooking, null)
  const failed = state && !state.ok ? state : null

  const values =
    failed?.values ??
    (member
      ? { ...EMPTY, name: member.name, email: member.email }
      : EMPTY)

  const errors: Partial<Record<BookingField, string>> =
    failed?.errors ?? {}

  const summary = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (failed) summary.current?.focus()
  }, [failed])

  const problem = (field: BookingField) =>
    errors[field]
      ? {
          'aria-invalid': true,
          'aria-describedby': `${field}-error`,
        }
      : {}

  return (
    <form action={formAction} noValidate className="grid gap-6">
      <SentValues value={values}>
        {failed && (
          <div ref={summary} tabIndex={-1} className="rounded-frame">
            <BookingProblem result={failed} />
          </div>
        )}

        {member && (
          <Notice label="Logged in">
            <p>
              {`You are logged in as ${member.name || member.email}. Your arrival registration will be saved to your account.`}
            </p>
          </Notice>
        )}

        <input type="hidden" name="clinic" value={clinic} />
        <input type="hidden" name="requestId" value={requestId} />

        <SlotPicker
          slots={slots}
          selected={values.timeSlot}
          error={errors.timeSlot}
        />

        <div className="grid gap-2">
          <Label htmlFor="name">
            Full Name{' '}
            <span className="font-normal text-ink-soft">
              (required)
            </span>
          </Label>

          <Input
            id="name"
            name="name"
            autoComplete="name"
            required
            defaultValue={values.name}
            className="scroll-mt-16"
            {...problem('name')}
          />

          {errors.name && (
            <FieldError id="name-error">
              {errors.name}
            </FieldError>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="email">
            Email Address{' '}
            <span className="font-normal text-ink-soft">
              (required)
            </span>
          </Label>

          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={values.email}
            className="scroll-mt-16"
            {...problem('email')}
          />

          {errors.email && (
            <FieldError id="email-error">
              {errors.email}
            </FieldError>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="groupSize">
            Number of Visitors{' '}
            <span className="font-normal text-ink-soft">
              (optional)
            </span>
          </Label>

          <Input
            id="groupSize"
            name="groupSize"
            type="number"
            inputMode="numeric"
            min={1}
            max={40}
            defaultValue={values.groupSize}
            className="scroll-mt-16"
            {...problem('groupSize')}
          />

          {errors.groupSize && (
            <FieldError id="groupSize-error">
              {errors.groupSize}
            </FieldError>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="note">
            Additional Information{' '}
            <span className="font-normal text-ink-soft">
              (optional)
            </span>
          </Label>

          <p id="note-hint" className="text-ink-soft">
            Let us know if you have any special requests or
            additional information regarding your festival visit.
            Maximum 500 characters.
          </p>

          <Textarea
            id="note"
            name="note"
            defaultValue={values.note}
            className="scroll-mt-28"
            {...problem('note')}
            aria-describedby={
              errors.note
                ? 'note-hint note-error'
                : 'note-hint'
            }
          />

          {errors.note && (
            <FieldError id="note-error">
              {errors.note}
            </FieldError>
          )}
        </div>

        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px overflow-hidden"
        >
          <label htmlFor="extra">Leave this field empty</label>

          <input
            id="extra"
            name="extra"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>

        <Notice>
          <p>{MADE_UP_DATA_NOTICE}</p>
        </Notice>

        <BookingSubmitButton />
      </SentValues>
    </form>
  )
}
