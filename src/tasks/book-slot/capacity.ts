
import type { CollectionBeforeChangeHook } from 'payload'
import { APIError } from 'payload'
import { lockTimeSlot } from '../../lib/slotLock'
import { PLACES } from './places'

export const FULL_MESSAGE =
  'This arrival window is full. Please select another arrival window.'

export const checkPlaces: CollectionBeforeChangeHook = async ({
  collection,
  data,
  operation,
  originalDoc,
  req,
}) => {
  const link =
    data[PLACES.bookingField] ??
    originalDoc?.[PLACES.bookingField]

  const slotId =
    typeof link === 'object' && link !== null
      ? link.id
      : link

  if (slotId === undefined || slotId === null) return data

  await lockTimeSlot(req, slotId, PLACES.slotCollection)

  const slot = await req.payload.findByID({
    collection: PLACES.slotCollection,
    id: slotId,
    depth: 0,
    req,
    overrideAccess: true,
    disableErrors: true,
  })

  if (!slot) return data

  const others = await req.payload.count({
    collection: collection.slug,
    where: {
      [PLACES.bookingField]: { equals: slotId },
      ...(operation === 'update' && originalDoc?.id
        ? { id: { not_equals: originalDoc.id } }
        : {}),
    },
    req,
    overrideAccess: true,
  })

  const stored = Number(
    (slot as unknown as Record<string, unknown>)[PLACES.placesField],
  )

  const places = Number.isFinite(stored) ? stored : 0

  if (others.totalDocs >= places) {
    throw new APIError(FULL_MESSAGE, 400)
  }

  return data
}
