# Decision: analytics

Written by: Léon (leonpyfferoen)

Whether the site measures how it is used, and with which tool. The starter's analytics are off until
`NEXT_PUBLIC_ANALYTICS` names a tool; see `src/lib/analytics.ts`.

## The question

- **The question:** Do we measure how our festival site is used, and with which tool?
- **The need or requirement behind it:** The organisers want to know how many visitors look at the
  rooms and go on to book a time slot (R1), so that they can plan the festival.

## Options considered

| Option | What it would give | What it would cost |
| --- | --- | --- |
| No analytics | Nothing to set up, and no data about our users leaves the site. | We cannot see how many people open the rooms or the booking page. |
| Vercel Web Analytics | Page views per page, referrers, devices and countries, in the Vercel project we already use. The starter already holds its code. | Free up to 50,000 events a month on the Hobby plan, with a reporting window of one month. No custom events on the free plan. |
| Matomo | Detailed statistics, and the data can stay on a server we choose. | Someone must host and maintain a Matomo server, and nobody in our team does. |

## The decision

- **We chose:** Vercel Web Analytics.
- **What we installed, and where its settings are:** The file `.env.production` in the root of the
  repository holds `NEXT_PUBLIC_ANALYTICS=vercel` (pull request #12). The site loads the script in
  `src/app/(site)/layout.tsx`. In Vercel, the project's Analytics tab is switched on by the owner of
  the Vercel project.
- **How we checked that it does what we expected:** On 8 December 2026, after the merge, we opened
  the live site with the browser's Network tab open and reloaded it. We saw the request for
  `script.js` and then the request named `view`, which Vercel answered with status 200: that is the
  page view being recorded.
- **Who took part in the decision:** Léon (leonpyfferoen).

## Why

- **Why we chose it:** It needs no second account and no extra server, because our site already runs
  on Vercel and the starter already holds the code: switching it on took one line. We read Vercel's
  pricing page: the Hobby plan includes 50,000 events a month, far more than a course project needs.
  We read Vercel's privacy page: it uses no third-party cookies and records page views anonymously.
- **What this evidence cannot tell us:** Page views show how many people open the rooms and the booking
  page, but not how many bookings are saved. That number is in /admin, under Bookings.

## Consequences

- **Its cost in money and in time:** Free on the Hobby plan; it took one pull request to switch on.
- **Who maintains it:** The owner of the Vercel project (role: releases and repository).
- **What we give up:** We see page views only. Custom events, such as a saved booking, and a reporting
  window longer than one month need the paid Pro plan. When the site passes 50,000 events in a month,
  Vercel pauses the collection.
- **How we could leave the tool later:** Remove the line from `.env.production` in a pull request, and
  switch Analytics off in the Vercel project. The site then loads no analytics script at all.
- **The data it collects about our users, and whether it needs a cookie banner:** Per page view: the
  time, the page, the referrer, the country, the browser, the operating system and the device type.
  No cookies, and no data that identifies a person, so we need no cookie banner. Our privacy page says
  that we count page views with Vercel Web Analytics.

## Facts read on

| Page | Its link | Read on |
| --- | --- | --- |
| Vercel: Pricing for Web Analytics | https://vercel.com/docs/analytics/limits-and-pricing | 8 December 2026 |
| Vercel: Web Analytics, Privacy and Compliance | https://vercel.com/docs/analytics/privacy-policy | 8 December 2026 |

## Review when

We review it when the organisers want to count saved bookings in the analytics, because the free plan
cannot do that, or when Vercel reports that we are near the 50,000 events a month.