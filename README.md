# TurfTime

Book a football turf in Dhaka: pick an hour, pay online, and the owner confirms.

This is the website, built with Next.js. The API is in the `server` folder (its own repo on GitHub).

## The problem it solves

Booking a football turf in Dhaka usually means phone calls, a bKash screenshot and hoping nobody else was given the same hour. TurfTime lets a player pick an hour, pay online and get a confirmed slot that nobody else can take.

## Live links

- Website: _add after deploy_
- API: _add after deploy_

## Roles and demo logins

| Role | Email | Password | Dashboard |
| --- | --- | --- | --- |
| Admin | admin@turftime.test | Admin123 | Totals and a chart, all users (change role, block), all paid bookings |
| Turf owner | owner@turftime.test | Owner123 | Bookings waiting for a yes or no, their turfs (add, edit, delete), earnings |
| Player | player@turftime.test | Player123 | Next game, booking history with payment status, their reviews |

Everyone logs in on the same page. The server says which role you are, and you land on that role's dashboard.

## Main features

- Sign up and log in with email and password, or with Google
- Turf list with search, area and size filters, sorting and pages, all done by the server
- Turf page with photos, a seven day and hour picker, and reviews
- Booking: pick an hour, pay with Stripe (test mode), and the booking is saved
- An hour can never be booked twice. The database itself refuses the second booking
- Status flow: Pending, Paid, Approved, Completed, Cancelled
- Owners add, edit and delete their own turfs. Players add, edit and delete their own reviews
- Private pages send you to log in, then back to the page you wanted
- Works on phone, tablet and desktop, with loading, empty and error screens

To pay in test mode use card `4242 4242 4242 4242`, any future date and any CVC.

## Tech

Next.js 16 (app router), React 19, Tailwind CSS 4, JavaScript.

## Folders

```
app/                  one folder per page
  layout.js           the frame around every page: font, top bar, footer
  globals.css         the colours and the shared styles (buttons, fields, headings)
  page.js             home
  turfs/              the list, and [id] for one turf
  login/, register/
  bookings/[id]/      one booking, also where Stripe sends you back
  dashboard/          the three dashboards, plus add and edit turf
  loading.js, error.js, not-found.js
components/           pieces used by the pages, grouped by what they belong to
  layout/             Navbar, Footer, LogoutButton
  auth/               AuthForm, GoogleButton
  turf/               TurfCard, SlotPicker, Reviews, TurfForm
  booking/            PayButton, StatusBadge
  dashboard/          PlayerDashboard, OwnerDashboard, AdminDashboard and their parts
  ui/                 ActionButton
lib/                  helpers
  serverApi.js        calls the API from pages that render on the server
  clientApi.js        calls the API from the browser
  safeNext.js         checks the "page to open after login"
  format.js           money, hours and dates as text
  slots.js            opening hours, today in Dhaka, the next seven days
  constants.js        areas, sizes, photos
public/turfs/         the turf photos
proxy.js              guards the private pages
next.config.mjs       passes /api/... on to the Express server
```

A file that starts with `"use client"` runs in the browser (forms, the slot picker, buttons that send a request). Every other file runs on the server, fetches its data there and sends finished HTML.

## Run it on your computer

You need Node.js 20 or newer. Start the server first (see its README), then:

```bash
npm install
cp .env.example .env.local   # then fill in the values, see the table below
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | starts the site for development |
| `npm run build` | builds the site for going live |
| `npm start` | runs the built site |
| `npm run lint` | checks the code with ESLint |

## Settings

Settings live in `.env.local`, which is never pushed to GitHub. `.env.example` lists the names.

| Name | What it is |
| --- | --- |
| `API_URL` | the address of the Express server, for example `http://localhost:5S000`. No slash at the end |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | the OAuth client ID from Google Cloud, for "Continue with Google". The same value as `GOOGLE_CLIENT_ID` on the server. Leave it empty to hide the Google button |

Restart `npm run dev` after changing a setting. No Stripe key is needed here: the server creates the payment page and the browser is sent to it.

## How the site talks to the server

`next.config.mjs` passes every request that starts with `/api/` on to the Express server at `API_URL`. The browser only ever talks to this site's address, so the login cookie is a normal first party cookie and is sent on every request.

- Pages that render on the server use `lib/serverApi.js`, which calls the Express server directly and passes the visitor's cookies along.
- Code in the browser uses `lib/clientApi.js`, which calls `/api/...` on this site.

## How private pages work

1. `proxy.js` runs on the server before `/dashboard` or `/bookings` is shown. No login cookie means a redirect to `/login?next=...`.
2. After logging in, the form sends you to the `next` address, so you land where you were going. Only addresses inside this site are accepted.
3. The page then asks the API who you are. The API checks the token and the role again on every request, so hiding a button is never the only protection.

The login token is kept in an `httpOnly` cookie set by the server. Page scripts cannot read it, and a reload on a private page keeps working because the browser sends the cookie by itself.

## One design decision

**Filters live in the address bar, not in component state.** The turf list reads `?q=`, `?area=`, `?size=`, `?sort=` and `?page=` from the URL and sends the same values to the server. That means a filtered list can be shared, bookmarked or reloaded and stays the same, the back button works, and the page needs no JavaScript to filter.

## Putting it live (Vercel)

1. Put the server live first (see its README) and copy its address.
2. Add New → Project, import this repo.
3. Add the two settings from the table above. `API_URL` is the live server address.
4. Deploy, then put this site's address into `CLIENT_URL` on the server, and add it under Authorized JavaScript origins in Google Cloud.

`API_URL` is read when the site is built, so redeploy after changing it.

## Photos

The turf photos are free stock photos from Unsplash and Pexels. Credits are in `public/turfs/CREDITS.md`.

## Author

Nusrat Chowdhury ([nusratch](https://github.com/nusratch))
