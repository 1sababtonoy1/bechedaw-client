# Bechedaw.com

A community marketplace for pre-owned goods in Bangladesh. "Beche daw" (বেচে দাও) means "sell it off".

- **Live site:** _add after deployment_
- **Server repository:** https://github.com/1sababtonoy1/bechedaw-server

## Purpose

People buy and sell used things in chat and social media groups, where nobody knows who is selling, nothing can be searched, and payment is a leap of faith. Bechedaw gives them one place with approved sellers, reviewed listings, secure card payment and reviews from real orders.

## Key features

**For buyers**
- Search by words, category, price, condition and place, with sorting and pages
- Bechedaw Assistant: describe what you need in English or Bangla and get real listings
- Card payment through Stripe, order timeline, refund requests, PDF receipts
- Wishlist with price-drop notifications
- Reviews after delivery, one per order

**For sellers**
- Application with identity document, reviewed by an admin
- Listings with up to 6 photos: create, edit, pause, delete
- Sales, shipping, payments, revenue charts and ratings

**For admins**
- Users, sellers, applications, listings, categories, orders, refunds, transactions and reviews
- Revenue, order, listing and application trends

**Everywhere**
- Three separate dashboards with strict role checks that survive a page refresh
- Notifications, light and dark theme, phone to desktop layouts, keyboard and screen reader support

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@bechedaw.example` | `Admin@Demo1` |
| Seller | `seller@bechedaw.example` | `Seller@Demo1` |
| Buyer | `buyer@bechedaw.example` | `Buyer@Demo1` |

Payments run in Stripe's test mode: card `4242 4242 4242 4242`, any future date, any CVC. Demo listings, orders and reviews are invented. Photos come from Unsplash.

## Built with

Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Motion (Framer Motion), BetterAuth with the MongoDB adapter.

### Packages

| Package | Used for |
|---|---|
| `next`, `react`, `react-dom` | the app |
| `better-auth`, `@better-auth/mongo-adapter`, `mongodb` | login, sessions, JWT |
| `@tanstack/react-query` | loading and caching data |
| `react-hook-form`, `@hookform/resolvers`, `zod` | forms and validation |
| `motion` | animation |
| `@base-ui/react`, `shadcn`, `cn`, `class-variance-authority`, `tw-animate-css` | interface components |
| `lucide-react` | icons |
| `recharts` | charts |
| `sonner` | toasts |
| `next-themes` | light and dark theme |
| `jspdf` | receipts |
| `server-only` | keeps server code out of the browser |

## Run it locally

Needs Node.js 22.24 or newer, and the [API](https://github.com/1sababtonoy1/bechedaw-server) running on port 5001 with a seeded database.

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000. [`.env.example`](.env.example) explains each variable.

| Script | What it does |
|---|---|
| `npm run dev` | development server |
| `npm run build`, `npm start` | production build and server |
| `npm run lint`, `npm run typecheck` | code checks |

## Structure

```
app/(site)        public pages, login, checkout
app/dashboard     user, seller and admin dashboards
components        interface, grouped by area
hooks             data and address-bar helpers
lib               API client, session checks, roles, validation
proxy.ts          sends visitors to log in before private pages
```

How login works: BetterAuth keeps the session in a secure cookie on this domain. For the API, the browser swaps it for a 15-minute token that stays in memory. The API checks the token and reads the role from the database.

## Deployment

The steps for both projects are in the server repository's [DEPLOYMENT.md](https://github.com/1sababtonoy1/bechedaw-server/blob/main/DEPLOYMENT.md).
