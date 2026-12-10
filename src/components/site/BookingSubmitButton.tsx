
'use client'

import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'

export function BookingSubmitButton() {
  const { pending } = useFormStatus()

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="disabled:cursor-wait disabled:opacity-100 disabled:hover:border-ink disabled:hover:bg-ink"
      >
        {pending ? 'Confirming your arrival…' : 'Confirm Arrival'}
      </Button>

      <p role="status" className="sr-only">
        {pending ? 'Confirming your arrival…' : ''}
      </p>
    </div>
  )
}
