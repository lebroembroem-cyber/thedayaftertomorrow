
import type { Media } from '@/payload-types'

export const SITE_TIME_ZONE = 'Europe/Brussels'

export function formatPrice(euros: number): string {
  return `EUR ${euros}`
}

const KEEP_TOGETHER = '\u00a0'

type When = {
  day: string
  startTime: string
  endTime?: string | null
  latestEnd?: string | null
}

export function formatWhen({
  day,
  startTime,
  endTime,
  latestEnd,
}: When): string {
  if (endTime) return `${day} ${startTime}–${endTime}`

  return latestEnd
    ? `${day} from ${startTime}, ends${KEEP_TOGETHER}by${KEEP_TOGETHER}${latestEnd}`
    : `${day} from ${startTime}`
}

export function formatSlotTime(startsAt: string | Date): string {
  const date = new Date(startsAt)

  const day = new Intl.DateTimeFormat('en-GB', {
    timeZone: SITE_TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)

  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: SITE_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date)

  return `${day}, ${time}`
}

export function placesLabel(placesLeft: number): string {
  if (placesLeft <= 0) return 'Arrival Window Full'

  return placesLeft === 1
    ? '1 spot available'
    : `${placesLeft} spots available`
}

export function imageFrom(
  media: number | Media | null | undefined,
) {
  if (!media || typeof media !== 'object' || !media.url) {
    return null
  }

  return {
    src: media.url,
    alt: media.alt,
    width: media.width ?? 1200,
    height: media.height ?? 800,
  }
}
