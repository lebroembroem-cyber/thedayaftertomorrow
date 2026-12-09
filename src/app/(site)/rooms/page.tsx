// The festival rooms, /rooms, with a filter in the address: /rooms?equipment=<slug> lists only the
// rooms that have that equipment. The filter is a plain form that sends with GET, so it works without
// JavaScript, the Back button returns to it, and a filtered list can be bookmarked or shared.
// The rooms are stored in the collection 'clinics' (labelled Rooms in /admin), the equipment in 'equipment'.
import type { Metadata } from 'next'
import { getPayload } from 'payload'
import { ButtonLink } from '@/components/site/ButtonLink'
import { FramedCard } from '@/components/site/FramedCard'
import { Notice } from '@/components/site/Notice'
import { PageTitle } from '@/components/site/PageTitle'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { formatWhen, imageFrom } from '@/lib/format'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'


// The page's picture, from the media library. To use another one, upload it in /admin and put its
// file name here.
const ROOMS_IMAGE = 'clinic-tools'

// The clinic's picture, from the media library (the seed uploads it). To use another one, upload it
// in /admin and put its file name here.
const CLINIC_IMAGE = 'festival-stage'

export const metadata: Metadata = {
  title: 'Rooms',
  description:
    'The rooms of Thedayaftertomorrow festival, with what each one has. Book a time slot in the room you want.',
}

// The address's ?equipment=... (Next.js passes it; a test may call the page without it).
type Props = { searchParams?: Promise<{ equipment?: string }> }

export default async function RoomsPage({ searchParams }: Props = {}) {
  const { equipment = '' } = (await searchParams) ?? {}
  const payload = await getPayload({ config })
  // The choices for the filter, and the one chosen (none when the address names no known equipment).
  const choices = (
    await payload.find({ collection: 'equipment', sort: 'name', depth: 0, limit: 100 })
  ).docs
  const chosen = choices.find((item) => item.slug === equipment)
  const rooms = (
    await payload.find({
      collection: 'clinics',
      where: chosen ? { equipment: { in: [chosen.id] } } : {},
      sort: 'name',
      depth: 0,
      limit: 100,
    })
  ).docs
  const picture = (
    await payload.find({
      collection: 'media',
      where: { filename: { contains: ROOMS_IMAGE } },
      limit: 1,
    })
  ).docs[0]

  return (
    <div className="grid gap-block pb-6">
      <PageTitle
        title="Rooms"
        intro="Find the festival room that suits you, then book a time slot on its page."
        image={imageFrom(picture)}
      />

      <form method="get" className="flex flex-wrap items-end gap-3">
        <div className="grid gap-2">
          <Label htmlFor="equipment">Equipment</Label>
          <NativeSelect id="equipment" name="equipment" defaultValue={chosen?.slug ?? ''}>
            <NativeSelectOption value="">Any equipment</NativeSelectOption>
            {choices.map((item) => (
              <NativeSelectOption key={item.id} value={item.slug}>
                {item.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <Button type="submit">Show rooms</Button>
      </form>

      {/* role="status": a screen reader reads out how many rooms the filter left. */}
      <p role="status" className="font-semibold">
        {chosen ? `Rooms with ${chosen.name}: ${rooms.length}` : `All rooms: ${rooms.length}`}
      </p>

      {rooms.length === 0 && !chosen ? (
        <Notice tone="warning" label="Not open yet" className="max-w-3xl">
          <p className="font-heading text-xl font-extrabold">Festival programme coming soon</p>
          <p>When the rooms open, you can book a time slot on this page.</p>
        </Notice>
      ) : rooms.length === 0 ? (
        <Notice tone="warning" label="No room" className="max-w-3xl">
          <p>No room matches this filter.</p>
          <ButtonLink href="/rooms" variant="secondary" className="mt-2 w-fit">
            Show all rooms
          </ButtonLink>
        </Notice>
      ) : (
        <ul className="grid gap-block sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <li key={room.id} className="grid">
              <FramedCard
                title={room.name}
                href={`/rooms/${room.slug}`}
                accent="coral"
                headingLevel="h2"
              >
                <p className="font-semibold">{formatWhen(room)}</p>
                <p>{room.summary}</p>
                <ButtonLink href={`/rooms/${room.slug}`} className="w-fit">
                  Book a time slot
                </ButtonLink>
              </FramedCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
