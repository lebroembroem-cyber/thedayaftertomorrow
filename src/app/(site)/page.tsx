
import { getPayload } from 'payload'
import { ButtonLink } from '@/components/site/ButtonLink'
import { FramedCard } from '@/components/site/FramedCard'
import { Hero } from '@/components/site/Hero'
import { Notice } from '@/components/site/Notice'
import { SITE_NAME } from '@/content/thedayaftertomorrow'
import { formatWhen, imageFrom } from '@/lib/format'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'

const HOME_IMAGE = 'workshop-tools'

const ACCENTS = ['coral', 'purple', 'mint', 'yellow'] as const

const STEPS = [
  {
    title: 'Explore the Festival',
    text: 'Discover our different festival areas, stages and experiences.',
  },
  {
    title: 'Plan Your Arrival',
    text: 'Select your favourite festival area and choose your preferred arrival window.',
  },
  {
    title: 'Confirm Your Visit',
    text: 'Enter your details, confirm your arrival and get ready for an unforgettable festival experience.',
  },
]

export default async function HomePage() {
  const payload = await getPayload({ config })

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

  const rooms = (await payload.find({ collection: 'clinics', sort: 'name', depth: 0, limit: 6 }))
    .docs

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
              Explore the Festival
            </ButtonLink>
            <ButtonLink href="/opening-hours" variant="secondary" size="lg">
              Festival Hours
            </ButtonLink>
          </>
        }
      />

      <section aria-labelledby="rooms" className="grid gap-block">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="rooms" className="text-3xl">
            Festival Areas
          </h2>
          <ButtonLink href="/rooms" variant="link">
            Explore All Festival Areas
          </ButtonLink>
        </div>

        {rooms.length > 0 ? (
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
                    Select Your Arrival Window
                  </ButtonLink>
                </FramedCard>
              </li>
            ))}
          </ul>
        ) : (
          <Notice tone="warning" label="Coming Soon" className="max-w-3xl">
            <p className="font-semibold">Festival programme coming soon</p>
            <p>Stay tuned for our festival areas, activities and arrival information.</p>
          </Notice>
        )}
      </section>

      <section
        aria-labelledby="how"
        className="grid gap-block rounded-panel bg-purple-wash p-6 sm:p-10"
      >
        <h2 id="how" className="text-3xl">
          Plan Your Festival Visit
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
