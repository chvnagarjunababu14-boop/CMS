# Fieldbitez CMS

Fieldbitez is a storefront and content management system for pure fruit and vegetable powders. The public site presents the product catalogue, brand story, and enquiry flow. The admin CMS manages products, customer enquiries, and store settings.

## Features

- Public storefront: home, catalogue, product detail, about, and contact
- Quick-view product modal and botanical catalogue browsing
- Admin login with protected CMS routes
- Product create, edit, publish, and image upload
- Enquiry inbox with status workflow
- Store configuration for brand, contact, catalogue display, and SEO
- InsForge backend for database, auth, storage, and row-level security

## Tech stack

- React 18, TypeScript, Vite
- React Router
- Tailwind CSS
- InsForge (`@insforge/sdk`)
- Vitest and Testing Library

## Getting started

### Prerequisites

- Node.js 18 or later
- npm
- An InsForge project with the CMS schema applied

### Install

```bash
npm install
```

### Environment

Copy the example file and add your InsForge project URL and public anon key:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Required variables:

```bash
VITE_INSFORGE_URL=https://<appkey>.<region>.insforge.app
VITE_INSFORGE_ANON_KEY=anon_<your_anon_key>
```

Keep `.env.local` private. Use the public anon key in the Vite app. Do not put an admin API key in client code or commit it to git.

### Database

Apply the schema and optional seed data from the InsForge SQL editor or CLI:

- `src/lib/schema.sql` — tables, RLS policies, and default site settings
- `src/lib/seed.sql` — starter product catalogue

Product images live in InsForge Storage under the `products` bucket. Local source images are in `images/` and `public/images/`.

### Run locally

```bash
npm run dev
```

The app starts on the Vite dev server, usually `http://localhost:5173`.

### Other scripts

```bash
npm run build    # typecheck and production build
npm run lint     # ESLint
npm test         # Vitest
npm run preview  # preview the production build
```

## Routes

| Path | Purpose |
| --- | --- |
| `/` | Home |
| `/products` | Product catalogue |
| `/products/:slug` | Product detail |
| `/about` | Brand story |
| `/contact` | Contact and enquiry form |
| `/admin/login` | Admin sign-in |
| `/admin` | CMS dashboard |
| `/admin/products` | Product management |
| `/admin/enquiries` | Enquiry inbox |
| `/admin/settings` | Store configuration |

Admin routes require an authenticated user with the `admin` role in `public.profiles`.

## Project structure

```text
images/                 Source product images imported by the app
public/images/          Static hero and pouch assets
src/components/         Storefront and shared UI
src/pages/              Public pages
src/pages/admin/        CMS pages
src/lib/                InsForge client, repositories, schema, and seed SQL
src/context/            Auth and site settings providers
src/lib/schema.sql      Database schema and RLS
src/lib/seed.sql        Catalogue seed data
.env.example            Environment template
```

## Deployment

This project is set up for Vite static hosting. `vercel.json` builds with `npm run build`, publishes `dist`, and rewrites client routes to `index.html`.

Set these environment variables on the host before building:

- `VITE_INSFORGE_URL`
- `VITE_INSFORGE_ANON_KEY`

## Security notes

- Row-level security restricts product writes, enquiry reads, and settings updates to admins.
- Public visitors can view published products and site settings, and can submit enquiries when enquiries are enabled.
- Never commit `.env.local`, `.insforge/project.json`, or admin API keys.
