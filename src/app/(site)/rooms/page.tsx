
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

const ROOMS_IMAGE = 'festival-stage'

export const metadata: Metadata = {
  title: 'Festival Areas',
  description:
    'Explore the different festival areas of The Day After Tomorrow and select your preferred arrival window.',
}

type Props = { searchParams?: Promise<{ equipment?: string }> }

export default async function RoomsPage({ searchParams }: Props = {}) {
  const { equipment = '' } = (await searchParams) ?? {}
  const payload = await getPayload({ config })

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
        title="Festival Areas"
        intro="Discover our stages, food and festival experiences. Explore your favourite areas and select your preferred arrival window."
        image={imageFrom(picture)}
      />

      <form method="get" className="flex flex-wrap items-end gap-3">
        <div className="grid gap-2">
          <Label htmlFor="equipment">Facilities</Label>
          <NativeSelect id="equipment" name="equipment" defaultValue={chosen?.slug ?? ''}>
            <NativeSelectOption value="">All Facilities</NativeSelectOption>
            {choices.map((item) => (
              <NativeSelectOption key={item.id} value={item.slug}>
                {item.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <Button type="submit">Show Festival Areas</Button>
      </form>

      <p role="status" className="font-semibold">
        {chosen
          ? `Festival Areas with ${chosen.name}: ${rooms.length}`
          : `All Festival Areas: ${rooms.length}`}
      </p>

      {rooms.length === 0 && !chosen ? (
        <Notice tone="warning" label="Coming Soon" className="max-w-3xl">
          <p className="font-heading text-xl font-extrabold">Festival programme coming soon</p>
          <p>Once our festival areas are announced, you can explore them and plan your arrival here.</p>
        </Notice>
      ) : rooms.length === 0 ? (
        <Notice tone="warning" label="No Festival Area Found" className="max-w-3xl">
          <p>No festival areas match your selected filter.</p>
          <ButtonLink href="/rooms" variant="secondary" className="mt-2 w-fit">
            Explore All Festival Areas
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
                  Select Your Arrival Window
                </ButtonLink>
              </FramedCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
