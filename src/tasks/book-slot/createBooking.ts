
import { APIError, ValidationError, type Payload } from 'payload'
import type { Booking } from '@/payload-types'
import { membersAreaOn } from '@/lib/membersArea'
import { SLOT_GONE_MESSAGE } from '@/collections/Bookings'
import { FULL_MESSAGE } from './capacity'
import { allowRequest, BOOKING_LIMIT, isTrapFilled } from './guards'

export type BookingValues = {
  timeSlot: string
  name: string
  email: string
  note: string
  groupSize?: string
  repairs?: string[]
}

export type BookingField = Exclude<keyof BookingValues, 'repairs'>

export type BookingResult =
  | { ok: true; bookingId: number }
  | {
      ok: false
      message: string
      field?: BookingField
      errors?: Partial<Record<BookingField, string>>
      values: BookingValues
      lost?: true
    }

export type BookingContext = {
  payload: Payload
  ip: string
  now: Date
  member?: number
}

export const NOT_SAVED_MESSAGE =
  'Your arrival registration was not saved. Please try again.'

export const TOO_MANY_MESSAGE =
  'Too many arrival registrations from this device. Please try again in an hour.'

export const SERVER_PROBLEM_MESSAGE =
  'Your arrival registration could not be saved due to a problem on our side. Please try again in a minute.'

export const FORM_USED_MESSAGE =
  'This form has already been submitted. Reload the page to register another arrival.'

export { SLOT_GONE_MESSAGE }

export const STARTED_MESSAGE =
  'This arrival window has already started. Please select a later arrival window.'

function read(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

function readValues(formData: FormData): BookingValues {
  return {
    timeSlot: read(formData, 'timeSlot'),
    name: read(formData, 'name'),
    email: read(formData, 'email'),
    note: read(formData, 'note'),
    ...(formData.has('groupSize')
      ? { groupSize: read(formData, 'groupSize') }
      : {}),
    repairs: formData
      .getAll('repairs')
      .map(String)
      .filter((id) => /^\d+$/.test(id)),
  }
}

function readRequestId(formData: FormData): string | undefined {
  const value = read(formData, 'requestId')
  return /^[A-Za-z0-9-]{8,64}$/.test(value) ? value : undefined
}

const EMAIL =
  /^(?!.*\.\.)[\w!#$%&'*+/=?^`{|}~-](?:[\w!#$%&'*+/=?^`{|}~.-]*[\w!#$%&'*+/=?^`{|}~-])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i

const EMAIL_MESSAGE =
  'Please enter a valid email address, such as name@example.com.'

async function check(
  values: BookingValues,
  clinicSlug: string,
  { payload, now }: BookingContext,
) {
  const errors: Partial<Record<BookingField, string>> = {}

  const slotId = Number(values.timeSlot)

  if (!values.timeSlot) {
    errors.timeSlot = 'Please select your preferred arrival window.'
  } else {
    const clinic = (
      await payload.find({
        collection: 'clinics',
        where: { slug: { equals: clinicSlug } },
        depth: 0,
        limit: 1,
        joins: false,
      })
    ).docs[0]

    const slot =
      Number.isInteger(slotId) && slotId > 0
        ? await payload.findByID({
            collection: 'timeSlots',
            id: slotId,
            depth: 0,
            joins: false,
            disableErrors: true,
          })
        : null

    if (!clinic || !slot || slot.clinic !== clinic.id) {
      errors.timeSlot =
        'Please select one of the available arrival windows for this festival area.'
    } else if (new Date(slot.startsAt) <= now) {
      errors.timeSlot = STARTED_MESSAGE
    }
  }

  if (!values.name) {
    errors.name = 'Please enter your full name.'
  } else if (values.name.length > 100) {
    errors.name = 'Your name can be at most 100 characters long.'
  }

  if (!values.email) {
    errors.email = 'Please enter your email address.'
  } else if (
    values.email.length > 254 ||
    !EMAIL.test(values.email)
  ) {
    errors.email = EMAIL_MESSAGE
  }

  if (values.note.length > 500) {
    errors.note =
      'Additional information can be at most 500 characters long.'
  }

  if (values.groupSize) {
    const size = Number(values.groupSize)

    if (!Number.isInteger(size) || size < 1 || size > 40) {
      errors.groupSize =
        'Please enter a number of visitors between 1 and 40, or leave this field empty.'
    }
  }

  return errors
}

function fieldProblems(
  errors: Partial<Record<BookingField, string>>,
  values: BookingValues,
): BookingResult {
  const fields = Object.keys(errors) as BookingField[]

  const message =
    fields.length === 1
      ? 'Your arrival registration was not saved. Please check the field marked below.'
      : `Your arrival registration was not saved. Please check the ${fields.length} fields marked below.`

  return {
    ok: false,
    message,
    field: fields[0],
    errors,
    values,
  }
}

async function savedEarlier(
  payload: Payload,
  requestId: string | undefined,
): Promise<Booking | undefined> {
  if (!requestId) return undefined

  const found = await payload.find({
    collection: 'bookings',
    where: { requestId: { equals: requestId } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })

  return found.docs[0]
}

function sameBooking(
  earlier: Booking,
  values: BookingValues,
): BookingResult {
  if (
    earlier.timeSlot === Number(values.timeSlot) &&
    earlier.email === values.email
  ) {
    return {
      ok: true,
      bookingId: earlier.id,
    }
  }

  return {
    ok: false,
    message: FORM_USED_MESSAGE,
    values,
  }
}

export async function createBooking(
  formData: FormData,
  context: BookingContext,
): Promise<BookingResult> {
  try {
    return await checkAndSave(formData, context)
  } catch (error) {
    context.payload.logger.error(
      { err: error },
      'A booking could not be saved',
    )

    return {
      ok: false,
      message: SERVER_PROBLEM_MESSAGE,
      values: readValues(formData),
    }
  }
}

async function checkAndSave(
  formData: FormData,
  context: BookingContext,
): Promise<BookingResult> {
  const { payload, ip } = context

  const values = readValues(formData)
  const requestId = readRequestId(formData)
  const clinicSlug = read(formData, 'clinic')

  if (isTrapFilled(formData)) {
    return {
      ok: false,
      message: NOT_SAVED_MESSAGE,
      values,
    }
  }

  const errors = await check(values, clinicSlug, context)

  if (Object.keys(errors).length > 0) {
    return fieldProblems(errors, values)
  }

  const earlier = await savedEarlier(payload, requestId)

  if (earlier) {
    return sameBooking(earlier, values)
  }

  if (
    !(await allowRequest(
      ip,
      BOOKING_LIMIT.requests,
      BOOKING_LIMIT.minutes,
      {
        payload,
        now: context.now,
      },
    ))
  ) {
    return {
      ok: false,
      message: TOO_MANY_MESSAGE,
      values,
    }
  }

  try {
    const booking = await payload.create({
      collection: 'bookings',
      data: {
        timeSlot: Number(values.timeSlot),
        name: values.name,
        email: values.email,
        note: values.note || undefined,
        groupSize: values.groupSize
          ? Number(values.groupSize)
          : undefined,
        requestId,
        member: membersAreaOn()
          ? context.member
          : undefined,
      },
      overrideAccess: true,
    })

    return {
      ok: true,
      bookingId: booking.id,
    }
  } catch (error) {
    const other = await savedEarlier(payload, requestId)

    if (other) {
      return sameBooking(other, values)
    }

    if (
      error instanceof APIError &&
      (error.message === FULL_MESSAGE ||
        error.message === SLOT_GONE_MESSAGE)
    ) {
      return {
        ok: false,
        message: error.message,
        field: 'timeSlot',
        errors: {
          timeSlot: error.message,
        },
        values: {
          ...values,
          timeSlot: '',
        },
      }
    }

    if (
      error instanceof ValidationError &&
      error.data.errors.some(
        (problem) => problem.path === 'email',
      )
    ) {
      return fieldProblems(
        { email: EMAIL_MESSAGE },
        values,
      )
    }

    throw error
  }
}
