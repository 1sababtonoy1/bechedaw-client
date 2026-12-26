# Bechedaw.com

A community marketplace for pre-owned goods in Bangladesh. "Beche daw" (বেচে দাও) means "sell it off".

- **Live site:** https://bechedaw-client-rust.vercel.app
- **Live API:** https://bechedaw-server-final.vercel.app/api/health
- **Server repository:** https://github.com/1sababtonoy1/bechedaw-server

## Purpose

People buy and sell used things in chat and social media groups, where nobody knows who is selling, nothing can be searched, and payment is a leap of faith. Bechedaw gives them one place with approved sellers, reviewed listings, secure card payment and reviews from real orders.

## Key features

**For buyers**
- Sign up with email or Google; the profile photo is optional and can be added later
- Search by words, category, price, condition and place, with sorting and pages
- Bechedaw Assistant: describe what you need in English or Bangla and get real listings
- Card payment through Stripe, order timeline, refund requests, PDF receipts
- Wishlist with price-drop notifications
- Reviews after delivery, one per order

**For sellers**
- Application with identity document, reviewed by an admin
- Listings with up to 6 photos: create, edit, pause, delete; an admin approves each one before it is public
- Sales, shipping, payments, revenue charts and ratings

**For admins**
- Manage users, sellers, applications, listings, categories, orders, refunds, transactions and reviews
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

### Try it

1. Log in as the **buyer**, open a listing, choose Buy Now and pay with the test card.
2. Log in as the **seller** and mark the sale as shipped.
3. Back as the **buyer**, mark it as delivered and leave a review.
4. Log in as the **admin** to see the order, the transaction and the charts.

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

Development: `typescript`, `tailwindcss`, `eslint`, `prettier`.

## Run it locally

Needs Node.js 22.24 or newer, and the [API](https://github.com/1sababtonoy1/bechedaw-server) running on port 5001 with a seeded database.

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Value |
|---|---|
| `BETTER_AUTH_URL` | address of this app: `http://localhost:3000` locally |
| `BETTER_AUTH_SECRET` | at least 32 random characters |
| `BETTER_AUTH_DB_URI` | MongoDB connection string, same cluster as the API |
| `NEXT_PUBLIC_API_URL` | address of the API: `http://localhost:5001` locally |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google login |

`BETTER_AUTH_URL` is this app and `NEXT_PUBLIC_API_URL` is the API. If they are mixed up, every login fails with "Invalid origin".

### Scripts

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

### How login works

BetterAuth keeps the session in a secure cookie on this domain. For the API, the browser swaps it for a 15-minute token that stays in memory. The API checks the token and reads the role from the database.

## Deployment

Both projects run on Vercel. A push to `main` updates the live site. The setup steps are in the server repository's [DEPLOYMENT.md](https://github.com/1sababtonoy1/bechedaw-server/blob/main/DEPLOYMENT.md).
