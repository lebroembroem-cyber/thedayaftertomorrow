
export const SITE_NAME = 'The Day After Tomorrow'

export const SITE_TITLE = {
  default: SITE_NAME,
  template: `%s · ${SITE_NAME}`,
}

export const THEDAYAFTERTOMORROW = {
  place: 'The Day After Tomorrow, Festival Site 1',
  email: 'hello@thedayaftertomorrow.example',
  pricingRule:
    'Plan your festival visit by selecting your preferred arrival window for each festival area.',

  clinicDefaults: {
    day: 'Saturday',
    startTime: '15:00',
    endTime: '17:00',
    slotMinutes: 30,
    placesPerSlot: 2,
    slotTimes: ['15:00', '15:30', '16:00', '16:30'],
  },
} as const

export const MADE_UP_DATA_NOTICE =
  'This is a practice project: use made-up details; no one will contact you.'

export const BOOKING_CONFIRMATION =
  `Your arrival registration is confirmed. We look forward to welcoming you to The Day After Tomorrow! ${MADE_UP_DATA_NOTICE}`
