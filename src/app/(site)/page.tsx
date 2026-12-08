// The home page. It shows what a user comes to do: find a room of the festival and book a time slot.
// Everything on it comes from the records editors keep in /admin (the home page's title and intro, the
// rooms, and the pricing rule in the Site facts global), never from a copy typed here, so a fact
// changed in /admin is right on every page at once.
// The layout (docs/design-rationale.md): the hero with the two main actions, then the rooms as cards,
// one per row on a phone, two on a tablet and three on a laptop, then the three steps of a booking.
import { getPayload } from 'payload'
import { ButtonLink } from '@/components/site/ButtonLink'
import { FramedCard } from '@/components/site/FramedCard'
import { Hero } from '@/components/site/Hero'
import { Notice } from '@/components/site/Notice'
import { SITE_NAME } from '@/content/thedayaftertomorrow'
import { formatWhen, imageFrom } from '@/lib/format'
import config from '@/payload.config'

// Read the database on every visit, never once while the site is built: editors' changes then show
// at once, and the build needs no database.
export const dynamic = 'force-dynamic'

// The home page's picture, from the media library. To use another one, upload it in /admin and put
// its file name here.
const HOME_IMAGE = 'workshop-tools'

// The offset colour of each room's card, in turn, so the row of cards looks like a festival poster.
const ACCENTS = ['coral', 'purple', 'mint', 'yellow'] as const

// The three steps of a booking, so a first-time visitor knows what to expect before starting.
const STEPS = [
  { title: 'Choose a room', text: 'Look at the rooms of the festival and what each one has.' },
  { title: 'Pick a time slot', text: 'Open a room and choose a free time slot that suits you.' },
  {
    title: 'Get your confirmation',
    text: 'Fill in your name and e-mail address. Your booking is saved at once.',
  },
]

export default async function HomePage() {
  const payload = await getPayload({ config })
  // One after the other, not all at once: simple to read, and quick enough for a page this small.
  const home = (
    await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1 })
  ).docs[0]
  const picture = (
    await payload.find({
      collection: 'media',
      where: { filename: { contains: HOME_IMAGE } },
      limit: 1,
    })
  ).docs[0]
  // The rooms a user can book, at most six on the home page; /rooms lists them all, with a filter.
  const rooms = (await payload.find({ collection: 'clinics', sort: 'name', depth: 0, limit: 6 }))
    .docs
  // The facts several pages share, such as the pricing rule (src/globals/SiteFacts.ts).
  const facts = await payload.findGlobal({ slug: 'site-facts', depth: 0 })

  return (
    <div className="grid gap-section pt-6 sm:pt-10">
      <Hero
        title={home?.title ?? SITE_NAME}
        text={home?.intro}
        image={imageFrom(picture)}
        actions={
          <>
            <ButtonLink href="/rooms" size="lg">
              Find a room
            </ButtonLink>
            <ButtonLink href="/opening-hours" variant="secondary" size="lg">
              Opening hours
            </ButtonLink>
          </>
        }
      />

      <section aria-labelledby="rooms" className="grid gap-block">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="rooms" className="text-3xl">
            Rooms
          </h2>
          <ButtonLink href="/rooms" variant="link">
            All rooms, with a filter
          </ButtonLink>
        </div>
        {rooms.length > 0 ? (
          // One card per row on a phone, two on a tablet, three on a laptop.
          <ul className="grid gap-block sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room, index) => (
              <li key={room.id} className="grid">
                <FramedCard
                  title={room.name}
                  href={`/rooms/${room.slug}`}
                  accent={ACCENTS[index % ACCENTS.length]}
                >
                  <p className="font-semibold">{formatWhen(room)}</p>
                  <p>{room.summary}</p>
                  <ButtonLink href={`/rooms/${room.slug}`} className="mt-1 w-fit">
                    Book a time slot
                  </ButtonLink>
                </FramedCard>
              </li>
            ))}
          </ul>
        ) : (
          <Notice tone="warning" label="Not open yet" className="max-w-3xl">
            <p className="font-semibold">Festival programme coming soon</p>
            <p>Check back for festival activities and booking details.</p>
          </Notice>
        )}
      </section>

      <section
        aria-labelledby="how"
        className="grid gap-block rounded-panel bg-purple-wash p-6 sm:p-10"
      >
        <h2 id="how" className="text-3xl">
          How booking works
        </h2>
        <ol className="grid gap-block md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="grid content-start gap-2">
              <span
                aria-hidden="true"
                className="grid size-11 place-items-center rounded-full bg-ink text-xl font-extrabold text-canvas"
              >
                {index + 1}
              </span>
              <h3 className="text-xl">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        {facts.pricingRule && (
          <Notice>
            <p>{facts.pricingRule}</p>
          </Notice>
        )}
      </section>
    </div>
  )
}
