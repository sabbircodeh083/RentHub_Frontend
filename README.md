# RentHub — Equipment Rental Platform (Frontend)

RentHub is a full-stack equipment rental marketplace that connects customers with verified local equipment owners. This repository contains the Next.js frontend: the public catalogue, authentication, role-based dashboards, analytics and Stripe payment pages.

- **Live URL:** [https://renthub-frontend-chi.vercel.app](https://renthub-frontend-chi.vercel.app)
- **Backend repository:** [sabbircodeh083/renthub_backend](https://github.com/sabbircodeh083/renthub_backend)

## Purpose

Renting equipment usually means calling around for prices and availability. RentHub brings the whole process online:

- **Customers** browse admin-approved equipment, save favorites, book with live availability checks and pay securely through Stripe.
- **Owners** list equipment with photos, manage rental requests, and track earnings on a dashboard.
- **Admins** approve listings, manage users and roles, monitor all bookings and view platform-wide analytics.

## Key Features

### Public site

- **Home page** with animated hero banner, 6 featured approved items (Framer Motion), category links, "How it works", "Why choose us", customer reviews and owner call-to-action sections.
- **All Equipment** catalogue with a 3-column responsive grid, server-side search (name, location, category), filters for category, rental type, price range and availability, sorting (price ascending/descending, newest) and pagination.
- **How It Works** and **About** pages with consistent headings, cards and CTAs.
- Global **loading**, **error** (retry-able) and styled **404 not found** states, theme toggle (light/dark) and fully responsive layouts with a new X logo in the footer.

### Authentication (Better Auth + MongoDB + JWT)

- Email/password sign-up with account type toggle — **Customer** or **Equipment Owner** (password rules: uppercase, lowercase, at least 6 characters).
- **Google social login**; Google sign-ups default to the `customer` role.
- No email verification or forgot-password flows.
- Protected equipment details and dashboards; signed-out visitors are redirected to login and returned afterwards.
- Better Auth issues JWTs (via its JWT plugin) that the backend verifies through the JWKS endpoint and fresh MongoDB roles.

### Customer dashboard

- **My Rentals** — table with equipment, start date, end date, booking date, total, payment status and booking status; pending/confirmed bookings can be cancelled.
- **Favorites** — persisted in MongoDB; add/remove from equipment cards and details, with a dedicated favorites page.
- **My Profile** — update name, phone, address and avatar (uploaded through the backend imgbb proxy).

### Owner dashboard

- **Add Equipment** — name, description, category dropdown, location, rental price, rental type (Daily/Weekly/Monthly), available quantity, condition, brand, model, image upload, rental terms; saved as `Pending` with owner info.
- **My Equipment** — searchable table with status filter, View Details link, Update dialog (re-submits as Pending) and Delete confirmation.
- **My Equipment Rentals** — paginated request table with Start rental / Complete / Cancel transitions matching the backend rules.
- **Owner analytics** — total listed equipment, completed rentals, total earnings and monthly earnings chart.
- **My Profile**.

### Admin dashboard

- **Analytics overview** — total users, total equipment, total bookings, pending approvals, completed rentals, total revenue and monthly booking/revenue charts.
- **All Users** — search, role filter, change roles (customer/owner/admin) and delete users; self-demotion and self-deletion are disabled.
- **All Equipment** — search/filter by status and category, Approve/Reject, Update dialog and Delete.
- **All Rentals** — search and filter by booking/payment status, with an admin booking-status override.
- **My Profile**.

### Booking and payments

- Booking modal collects start date, end date, quantity, contact number, delivery address and notes, with automatic total calculation by rental duration and quantity.
- Stripe Checkout redirect, payment success verification page and cancellation page.
- Payment status and booking status update after successful payment.

## Tech Stack & npm Packages

| Package | Purpose |
| --- | --- |
| `next` 16.4.6 (App Router) | React framework, server components, route handlers |
| `react` / `react-dom` 19 | UI runtime |
| `typescript` | Type-safe code |
| `tailwindcss` 4 + `tw-animate-css` | Styling and animations |
| `shadcn` + `@base-ui/react` | Accessible UI primitives |
| `better-auth` + `mongodb` | Authentication, JWT plugin and MongoDB adapter |
| `framer-motion` | Landing page animations |
| `recharts` | Admin and owner analytics charts |
| `lucide-react` | Icons |
| `sonner` | Toast notifications |
| `next-themes` | Light/dark theme toggle |
| `cn`, `class-variance-authority` | Class merging and component variants |

Fonts are loaded with `next/font/google` (Space Grotesk for headings, Geist for body).

## Demo Accounts

Seeded accounts (see seeding instructions below):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@renthub.com` | `Admin@123` |
| Owner | `owner@renthub.com` | `Owner@123` |
| Customer | `customer@renthub.com` | `Customer@123` |

Extra seeded customers: `arif@renthub.com` and `sadia@renthub.com` (password `Customer@123`).

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Make sure the backend API is running on `http://localhost:8000` and click **Login** to use the demo accounts.

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run format` | Format code with Prettier |

### Environment Variables

Create a `.env` file (not committed) with:

| Variable | Description |
| --- | --- |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth to sign sessions/tokens |
| `BETTER_AUTH_URL` | Public URL of the frontend (e.g. `http://localhost:3000`) |
| `DATA_BASE_URL` | MongoDB connection string used by Better Auth and seeding |
| `MONGODB_DB_NAME` | MongoDB database name (default `Renthub`) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `NEXT_PUBLIC_API_URL` | Backend API base URL (e.g. `http://localhost:8000`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (test or live) |
| `ADMIN_EMAIL` | Seeded admin email (default `admin@renthub.com`) |
| `ADMIN_PASSWORD` | Seeded admin password (default `Admin@123`) |
| `SEED_SECRET` | Shared secret required to call the seed endpoint |

### Seeding the Database

The route handler `POST /api/seed` is idempotent and creates the demo admin, owner and customer accounts, 10 approved equipment listings, 1 pending listing, sample bookings with payments across the last six months, and favorites.

```bash
curl -X POST http://localhost:3000/api/seed \
  -H "x-seed-secret: <your SEED_SECRET>"
```

The same endpoint can be called once against the deployed frontend (`https://<frontend-domain>/api/seed`) with the production `SEED_SECRET` header.

## Project Structure

```
app/
  (site)/            Public pages: home, equipment, about, how-it-works, login, register, payment
  dashboard/         Role-based dashboards (customer, owner, admin) and profiles
  api/auth/[...all]  Better Auth route handler
  api/seed/          Idempotent demo data seeding endpoint
  error.tsx          Global error boundary
  loading.tsx        Global loading UI
  not-found.tsx      Styled 404 page
components/
  home/              Landing page sections
  equipment/         Catalogue browser, cards, filters, details, booking dialog
  dashboard/         Shared dashboard shell, tables, forms, analytics charts
  payment/           Payment success/cancel UI
  shared/            Image upload field, confirm dialog
  site/              Header, footer, logo, theme toggle, user menu
  ui/                shadcn/Base UI primitives
lib/                 API client, auth config, constants, types, formatters, upload helper
hooks/               `useApi` data-fetching hook
proxy.ts             Cookie-based route guard for /dashboard
```

## Deployment

Deployed on [Vercel](https://vercel.com). Add all environment variables above in the Vercel project settings, then deploy:

```bash
vercel --prod
```
