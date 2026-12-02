// One piece of equipment, /equipment/<slug>: the other side of the many-to-many. It lists every room
// that has it, read through the join on equipment (src/collections/Equipment.ts).
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'
import { PageTitle } from '@/components/site/PageTitle'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

// cache(): the page and its browser-tab title ask for the same record once per visit.
const findEquipment = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const found = await payload.find({ collection: 'equipment', where: { slug: { equals: slug } }, depth: 1, limit: 1, joins: { rooms: { limit: 100 } } })
  return found.docs[0]
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const equipment = await findEquipment((await params).slug)
  return equipment ? { title: equipment.name } : {}
}

export default async function EquipmentPage({ params }: Props) {
  const equipment = await findEquipment((await params).slug)
  if (!equipment) notFound()
  const rooms = (equipment.rooms?.docs ?? []).filter((room) => typeof room === 'object')

  return (
    <div className="grid gap-block pb-6">
      <PageTitle title={equipment.name} intro={equipment.description} />
      <section aria-labelledby="rooms" className="grid gap-3 px-6 sm:px-10 lg:px-14">
        <h2 id="rooms" className="text-2xl">{rooms.length === 0 ? 'No room has this yet' : `Rooms with ${equipment.name}`}</h2>
        <ul className="grid gap-1">
          {rooms.map((room) => (
            <li key={room.id}>
              <Link href={`/rooms/${room.slug}`}>{room.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}