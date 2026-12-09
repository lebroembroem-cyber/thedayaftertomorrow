# Hand-over

Everything the next owner of this site needs. Never write a
password, a secret or a connection string in this file.

Written by: Léon (leonpyfferoen)

## Who owns what

- **Live site:** https://thedayaftertomorrow.vercel.app
- **Repository:** https://github.com/lebroembroem-cyber/thedayaftertomorrow
- **Admin screen:** https://thedayaftertomorrow.vercel.app/admin

| Service | What it holds | Owner (account name, not the password) |
| --- | --- | --- |
| GitHub | the code | The account `lebroembroem-cyber`, which belongs to one team member (role: releases and repository). |
| Vercel | the live site and its settings | The account `thibaultkerckhove`, the same team member. |
| Neon | the database (connected through Vercel) | Connected through the Vercel account `thibaultkerckhove`. |
| Vercel Blob | the images | Connected through the Vercel account `thibaultkerckhove`. |

Gap: every account belongs to one person. Before that member leaves, the repository and the Vercel
project must be transferred to an account of the festival organisation.

| Responsibility | Owner (a role) | Who can log in | Last tested |
| --- | --- | --- | --- |
| Content | Informational task | The members with an account in `/admin`, as editors. | 2 December 2026, when the rooms and their time slots were added in `/admin`. |
| Access | Releases and repository | The owner of the GitHub repository and of the Vercel project, and every editor in `/admin` can add another editor. | 8 December 2026, when a member who had just been added as a collaborator pushed his first branch. |
| Updates | Releases and repository | The owner of the GitHub repository. | Never. |
| Monitoring | Research and testing | Anyone, on the live site; Vercel Analytics through the owner of the Vercel project. | 9 December 2026, when a member did the booking task on the live site and found that every time slot was in the past. |
| Backup and restore | Releases and repository | The owner of the Vercel project, through Neon. | Never. Gap: nobody has made a copy of the database or tried to put one back. |
| Ownership | Releases and repository | The owner of the GitHub repository and of the Vercel project. | Never. Gap: the accounts belong to one member, not to the festival. |

- **Who edits which content in `/admin`:** The member with the role informational task keeps the
  pages (Home, About, Contact, Opening hours, Privacy) right; the member with the role content model
  and data keeps the rooms, the equipment and the time slots right.
- **How a new editor gets an account:** A user who is logged in to `/admin` opens Users, then Create
  new, and gives the new editor an e-mail address and a first password, which the editor changes.
- **What needs a developer:** A new field, a new collection, a new page type, a change to the booking
  form or to the design.

## Left out, and in which order

1. **Time slots that stay in the future.** Today an editor must add each time slot by hand, and when
   every slot is in the past, nobody can book. Users lose the whole booking task.
2. **A programme page with the artists per room and per hour.** Visitors cannot see who plays where
   and when, so they cannot choose a room for an artist.
3. **A picture of each room.** The room cards show text only, so visitors cannot see what a room
   looks like before they book.
4. **A waiting list for full time slots.** A visitor who meets a full slot cannot hear that a place
   came free.
5. **Directions to the festival.** The map on the contact page shows the place, but gives no route
   by public transport or by car.

- **What does not work yet, or could break:** On 9 December 2026 every time slot on the live site
  was in the past and the hero picture was missing; both were repaired the same day in `/admin`. They
  can break again: time slots run out, and nothing warns us. Vercel builds no preview for a pull
  request by a member who is not in the Vercel project. Not tested: the booking form with a screen
  reader on a phone, and our usability test had only one participant.
- **What to do about it:** Before each festival, add time slots in the future in `/admin`, and do the
  booking task once on the live site. Upload the hero picture again in `/admin`, under Media. Add
  every member to the Vercel project, or check a pull request on the live site right after its merge.
  Test the booking form with a screen reader before the festival is announced.

## How you will know it works

- **Bookings saved:** counted in `/admin`, under Bookings, every week. With 0 new bookings in a week
  before the festival, do the booking task yourself on the live site.
- **Time slots open:** Count the available time slots on the live site at `/rooms` every week. Action threshold: fewer than 2 available time slots in total across all rooms (0 or 1). When this threshold is reached, the owner of the content model and data role adds new future time slots in `/admin`.
- **Visitors:** page views read in Vercel Analytics every week. With fewer than 20 page views of
  `/rooms` in a week before the festival, check that the home page links to the rooms and that the
  site is announced.

How to run, change and deploy the site safely:

- On your own computer: `docs/guides/local-setup.md`.
- Our own step: after each merge into `main`, the author opens the live site and checks the change
  there, because Vercel builds no preview for members who are not in the Vercel project.
- A change reaches the live site through `main`. Never use Vercel's "Promote to Production": use
  Redeploy, and check that the build log shows `MIGRATIONS: verified committed migrations`.
- **How a change goes live:** A change to the code goes live through a branch and a pull request
  with its preview and its AI note. Its author waits for the starter's checks, reads what they say,
  and merges it into `main`.
- **How we go back:** To go back to the version before, use **Revert** on the merged pull request on
  GitHub. It opens a new pull request that undoes the change: merge it like any other, so that its
  build runs. A revert leaves the database as it is: a migration that has already run stays.