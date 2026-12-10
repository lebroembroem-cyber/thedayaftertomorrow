
import Link from 'next/link'
import { SITE_NAME } from '@/content/thedayaftertomorrow'

const LINKS = [
  { href: '/rooms', label: 'Festival Areas' },
  { href: '/opening-hours', label: 'Festival Hours' },
  { href: '/about', label: 'About the Festival' },
  { href: '/contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy Policy' },
]

export function Footer() {
  return (
    <footer className="mt-section bg-blue-tint">
      <div className="mx-auto grid max-w-page gap-block px-gutter py-12 sm:grid-cols-[2fr_1fr]">
        <div className="grid content-start gap-2">
          <p className="font-heading text-xl font-black">
            {SITE_NAME}
          </p>

          <p className="max-w-[32ch] text-ink-soft">
            Discover a world of music, incredible artists and unforgettable festival experiences.
          </p>
        </div>

        <nav aria-label="Footer" className="grid content-start gap-2">
          <h2 className="text-sm font-bold tracking-[0.08em] uppercase">
            Festival Information
          </h2>

          <ul className="grid gap-1">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="border-t border-line pt-6 text-sm text-ink-soft sm:col-span-2">
          {SITE_NAME} is a fictional festival website created for the course Building better websites. Team code: T30-HH7T.
        </p>
      </div>
    </footer>
  )
}
