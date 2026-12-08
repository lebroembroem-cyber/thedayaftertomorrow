For teams; a learner working alone can delete this file.

# Design rationale

Written by: Maud (MaudPortier) and Léon (leonpyfferoen)

Why our site looks and behaves the way it does. It is read by whoever changes the design later, so
they know what each choice protects.

## Sketches

- **Our sketches:** nog geen sketches
- **What we changed between them:** In the first sketch, the festival stages were displayed in a long list. In the second sketch, they were displayed as cards with images to make browsing easier. We also moved the schedule section higher on the page so visitors can quickly find upcoming events

## Palette and type

All colours are defined once, as custom properties in `src/app/(site)/globals.css`.

| Colour (its name and value) | What it is used for |
| --- | --- |
| Night purple, `--color-ink`, #1f0a3d | All text, the frames of cards, and the main buttons |
| Soft purple, `--color-ink-soft`, #5a4778 | Secondary text, such as hints under form fields |
| Festival purple, `--color-link`, #7c1fd6 | Links and the focus ring that shows where the keyboard is |
| Neon pink, `--color-coral` and `--color-brand`, #ff2e88 | The festival's signature colour: the solid offset behind buttons, cards and the hero picture, and the marker on the current page in the menu |
| Light purple, `--color-purple-wash`, #f5efff | The background of the hero and of "How booking works" |
| Mint #33dfc8 and yellow #ffcf11 | The offsets of the other room cards, so a row of cards looks like a festival poster |
| White, `--color-canvas`, #ffffff | The page background |

| Text colour | Background colour | Contrast ratio | Measured with |
| --- | --- | --- | --- |
| Night purple #1f0a3d | White #ffffff | 17.96:1 | WCAG 2.1 contrast formula |
| Night purple #1f0a3d | Light purple #f5efff | 15.97:1 | WCAG 2.1 contrast formula |
| Soft purple #5a4778 | White #ffffff | 8.05:1 | WCAG 2.1 contrast formula |
| Festival purple #7c1fd6 (links) | White #ffffff | 6.94:1 | WCAG 2.1 contrast formula |
| Festival purple #7c1fd6 (links) | Light purple #f5efff | 6.17:1 | WCAG 2.1 contrast formula |
| White #ffffff (button text) | Night purple #1f0a3d | 17.96:1 | WCAG 2.1 contrast formula |

Every pair passes the 4.5:1 that normal text needs. Neon pink is never used for text: it only colours
offsets and markers, next to a night purple frame.

- **Our fonts and sizes:** Poppins, for headings and text, in the weights 400, 600, 700 and 800. It is
  served from our own site (next/font), so the user's browser asks Google for nothing. Body text is
  17 px (`--text-base`), the page title on the home page 36 to 48 px.
- **Why these colours and fonts fit our users:** Our users are festival-goers. Night purple and neon
  pink feel like a stage at night, and the round, bold Poppins looks like a festival poster. The dark
  text on light backgrounds keeps every page easy to read on a phone in daylight, at the festival
  itself.

## Layout at phone and laptop width

| Page | On a phone (390 px wide) | On a laptop (1100 px wide) |
| --- | --- | --- |
| Home | One column: the hero with its text, the buttons "Find a room" and "Opening hours" and the picture under it; then the rooms as cards, one per row; then the three steps of a booking, one under the other. | The hero's text and picture side by side; the rooms as cards, three in a row; the three steps of a booking side by side. |
| Rooms | The filter, then the rooms as cards, one per row. | The filter, then the rooms as cards, three in a row. |
| A room's page (the booking) | One column: the room's facts, then its description, its equipment and the booking form with its time slots. | The description, the equipment and the booking form on the left, and the room's facts in a narrow column on the right. |
| Contact | One column: the e-mail address and the place, then the map, as wide as the screen. | The same column, at reading width, with the map under the place. |

## The principles we applied

| Principle | What we did | Where it shows on our site |
| --- | --- | --- |
| Visibility of system status | Every time slot says how many places are left, and a full slot says "Full" in words. While a booking is saved, the button says "Saving your booking…". | A room's page |
| Error prevention | A full slot or a slot that has started cannot be chosen, and the button cannot be pressed twice while a booking is saved. | The booking form on a room's page |
| Fitts's Law | The main actions are large buttons: "Find a room" in the hero, and "Book a time slot" on every room card. | The home page and the rooms list |
| Signifiers | Buttons are filled night purple with a pink offset, and links are purple and underlined, so a user sees what can be clicked. A full slot says "Full" in words, not only in a colour. | Every page |

## Forms and feedback

**Form:** the booking form on a room's page

| State | What the user sees |
| --- | --- |
| Empty | Name and e-mail address are marked "(required)"; how many people and the note are marked "(optional)". |
| Pending | The button says "Saving your booking…" and cannot be pressed again until the answer is back. |
| Invalid | "Your booking was not saved. Check the field marked below." The field says what is wrong, for example "Enter your e-mail address.", and what the user typed stays in the form. |
| Full | "This slot is full. Choose another time." The slot now says "Full", and the user's name and e-mail address stay in the form. |
| Failed | "We could not reach the server, so we cannot say whether your booking was saved." with the advice to check the connection and press "Book this slot" again, because the user will not be booked twice. |
| Repeated | The same form cannot save twice: "This form already saved a booking. Reload the page to make another booking." |
| Saved | The page "Booking saved" shows the room and the time of the booking, and links back to the room. |

## What makes it our own

- **What differs from the starter:** Our own palette (night purple, festival purple and neon pink) and
  the font Poppins. A home page of our own: a purple hero with two actions, every room as a card with
  its own offset colour, three in a row on a laptop, and a section "How booking works". The rooms list
  uses the same grid of cards. A map of the festival site on the contact page. All words are about
  our festival: rooms, time slots and the programme.
- **What we kept from the starter, and why it fits our users:** The menu, the booking form and its
  messages, because they already work on a phone and with the keyboard, and most of our visitors book
  on their phone. The framed cards with a solid offset, because they look like festival tickets.