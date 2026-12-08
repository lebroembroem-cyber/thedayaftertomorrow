# Decision: an integration

Written by: Léon (leonpyfferoen)

Whether the site connects to another service, and to which.

## The question

- **The question:** Do we show a map of where the festival takes place, and from which service?
- **The need or requirement behind it:** Visitors need to know where the festival is before they book
  (R2: a visitor can view information about the festival, including its location). The contact page
  only gave the place as text: "Liège, Belgium".

## Options considered

| Option | What it would give | What it would cost |
| --- | --- | --- |
| No integration | The place as text on the contact page. Nothing to set up, and no data leaves our site. | A visitor must look up the way in another app. |
| A map from OpenStreetMap | A map with a marker on the festival site, on the contact page, plus a link to the same map on openstreetmap.org. | No account and no key. OpenStreetMap receives each visitor's internet address when the map loads. No guarantee that the map is always available. |
| A map from Google Maps | A familiar map, with directions. | An embedded Google map loads Google's cookies and scripts, so our privacy page and possibly a cookie banner would have to cover it. |

## The decision

- **We chose:** A map from OpenStreetMap on the contact page, with its marker on Parc de la Boverie in
  Liège.
- **What we installed, and where its settings are:** OpenStreetMap's own embed (an `iframe`), following
  the course's recipe R11, in `src/app/(site)/contact/page.tsx` (pull request #13). The place is set by
  the numbers `bbox` and `marker` in the address of the `iframe`, and in the link below it. To move the
  marker, find the place on openstreetmap.org, choose Share, then HTML, and copy the new numbers.
- **How we checked that it does what we expected:** On 8 December 2026 we opened
  https://thedayaftertomorrow.vercel.app/contact on the live site. The map shows Liège with the
  marker, and the link "Open the map on its own page" opens the same place on openstreetmap.org. The
  map and the link can both be reached with the Tab key, and the map has a title for screen readers.
- **Who took part in the decision:** Léon (leonpyfferoen).

## Why

- **Why we chose it:** It needs no account and no key: we read OpenStreetMap's tile usage policy, which
  needs no specific API for a map on a page. It is on the course's list of suggested integrations, and
  the course gives the recipe for it (R11). It sends less to a third party than an embedded Google map,
  which loads Google's own scripts.
- **What this evidence cannot tell us:** How many visitors actually use the map to find the festival,
  and whether a map helps them more than the address as text.

## Consequences

- **The accounts it needs, and its cost in money and in time:** No account, free; one pull request to
  add it.
- **Who maintains it:** The member with the role informational task, who keeps the contact page up to
  date.
- **What we give up:** The map gives no directions, and OpenStreetMap promises no availability: it may
  block or stop the service without notice.
- **How we could leave the service later:** Remove the `iframe` and the link below it from
  `src/app/(site)/contact/page.tsx` in a pull request. The place stays on the page as text.
- **The personal data that leaves our site, and whether it needs a cookie banner:** When the map loads,
  the visitor's browser sends their internet (IP) address to OpenStreetMap. The OpenStreetMap Foundation's
  privacy policy says that it records internet addresses in temporary logs of the use of its services. Our privacy page names OpenStreetMap and says what reaches it. We use the map only to show a
  place, so we did not add a cookie banner; we check this again when we review the decision.
- **What happens to our site when the service is down:** The frame of the map stays empty, but the
  contact page still shows the place as text, and the link to openstreetmap.org stays.

## Facts read on

| Page | Its link | Read on |
| --- | --- | --- |
| OpenStreetMap Foundation: Tile Usage Policy | https://operations.osmfoundation.org/policies/tiles/ | 8 December 2026 |
| OpenStreetMap Foundation: Privacy Policy | https://osmfoundation.org/wiki/Privacy_Policy | 8 December 2026 |

## Review when

We review it when the festival moves to another place, or when the map stops loading on the live site.