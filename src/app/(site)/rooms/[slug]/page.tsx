
import { randomUUID } from 'node:crypto'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'
import { BookingForm } from '@/components/site/BookingForm'
import { Notice } from '@/components/site/Notice'
import { PageTitle } from '@/components/site/PageTitle'
import { ParentLink } from '@/components/site/ParentLink'
import { formatSlotTime, formatWhen, imageFrom } from '@/lib/format'
import { membersAreaOn, signedInMember } from '@/lib/membersArea'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'

const ROOMS_IMAGE = 'festival-stage'

type Props = { params: Promise<{ slug: string }> }

const findClinic = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const found = await payload.find({
    collection: 'clinics',
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
    joins: false,
  })
  return found.docs[0]
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const clinic = await findClinic((await params).slug)
  if (!clinic) return {}
  return { title: clinic.name, description: clinic.summary }
}

export default async function ClinicPage({ params }: Props) {
  const clinic = await findClinic((await params).slug)

  if (!clinic) notFound()

  const payload = await getPayload({ config })

  const picture = (
    await payload.find({
      collection: 'media',
      where: { filename: { contains: ROOMS_IMAGE } },
      limit: 1,
    })
  ).docs[0]

  const facts = await payload.findGlobal({
    slug: 'site-facts',
    depth: 0,
  })

  const member = membersAreaOn()
    ? await signedInMember(payload, await headers())
    : null

  const upcoming = await payload.find({
    collection: 'timeSlots',
    where: {
      clinic: { equals: clinic.id },
      startsAt: { greater_than: new Date().toISOString() },
    },
    sort: 'startsAt',
    depth: 0,
    limit: 100,
    joins: false,
  })

  const booked =
    upcoming.docs.length === 0
      ? { docs: [] }
      : await payload.find({
          collection: 'bookings',
          where: {
            timeSlot: { in: upcoming.docs.map((slot) => slot.id) },
          },
          select: { timeSlot: true },
          depth: 0,
          pagination: false,
          overrideAccess: true,
        })

  const taken = new Map<number, number>()

  for (const booking of booked.docs) {
    const slotId = booking.timeSlot as number
    taken.set(slotId, (taken.get(slotId) ?? 0) + 1)
  }

  const slots = upcoming.docs.map((slot) => ({
    id: slot.id,
    label: formatSlotTime(slot.startsAt),
    placesLeft: Math.max(0, slot.places - (taken.get(slot.id) ?? 0)),
  }))

  const allFull =
    slots.length > 0 && slots.every((slot) => slot.placesLeft === 0)

  return (
    <article className="pb-6">
      <ParentLink
        href="/rooms"
        label="Festival Areas"
        current={clinic.name}
      />

      <PageTitle
        title={clinic.name}
        intro="Discover this festival area and select your preferred arrival window."
        image={imageFrom(picture)}
        className="mt-3 sm:mt-4"
      />

      <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <section
          aria-labelledby="facts"
          className="framed grid gap-4 p-6 offset-coral lg:col-start-2 lg:row-start-1"
        >
          <h2 id="facts" className="text-xl">
            Area Information
          </h2>

          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
            <dt className="text-ink-soft">Festival Hours</dt>
            <dd className="font-semibold">{formatWhen(clinic)}</dd>

            {clinic.capacity && (
              <>
                <dt className="text-ink-soft">Capacity</dt>
                <dd className="font-semibold">
                  {clinic.capacity} visitors
                </dd>
              </>
            )}

            {facts.place && (
              <>
                <dt className="text-ink-soft">Location</dt>
                <dd className="min-w-0 font-semibold [overflow-wrap:anywhere]">
                  {facts.place}
                </dd>
              </>
            )}
          </dl>
        </section>

        <div className="grid content-start gap-block lg:col-start-1 lg:row-start-1">
          <section aria-labelledby="about" className="grid gap-3">
            <h2 id="about" className="text-2xl">
              About This Area
            </h2>

            <p className="max-w-(--container-reading)">
              {clinic.summary}
            </p>
          </section>

          {(clinic.equipment ?? []).length > 0 && (
            <section aria-labelledby="equipment" className="grid gap-3">
              <h2 id="equipment" className="text-2xl">
                Facilities
              </h2>

              <ul className="grid gap-1">
                {(clinic.equipment ?? []).map((item) =>
                  typeof item === 'object' ? (
                    <li key={item.id}>
                      <Link href={`/equipment/${item.slug}`}>
                        {item.name}
                      </Link>
                    </li>
                  ) : null,
                )}
              </ul>
            </section>
          )}

          <section
            aria-labelledby="book"
            className="framed grid gap-5 p-5 offset-coral sm:p-8"
          >
            <h2 id="book" className="text-2xl">
              Select Your Arrival Window
            </h2>

            {slots.length === 0 ? (
              <Notice tone="warning" label="Coming Soon">
                <p>
                  Arrival windows are not available yet. Check back soon
                  to plan your festival visit.
                </p>
              </Notice>
            ) : allFull ? (
              <Notice tone="warning" label="All Arrival Windows Full">
                <p className="font-semibold">
                  All available arrival windows are currently full.
                </p>
                <p>
                  Check back later for newly available spots.
                </p>
              </Notice>
            ) : (
              <BookingForm
                clinic={clinic.slug}
                slots={slots}
                requestId={randomUUID()}
                member={member && {
                  name: member.name ?? '',
                  email: member.email,
                }}
              />
            )}
          </section>
        </div>
      </div>
    </article>
  )
}
