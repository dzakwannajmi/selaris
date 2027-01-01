# Selaris

A marketplace for small art and craft businesses in South Kalimantan, Indonesia: sasirangan cloth, purun weaving and rattan.
Built as a coursework project for an E-Commerce class. The website itself is in Indonesian.

Live demo: https://selaris-lac.vercel.app (payments are simulated; stores, products and prices are sample data).

## Features

- **Buyers:** catalog with search and filters, favorites, cart, checkout, simulated payment, order tracking, reviews.
- **Sellers:** apply for a store, manage products and stock, check payment proofs, ship orders, sales summary.
- **Admins:** approve stores, moderate products and reviews, manage categories and users, monitor orders.

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4 and Supabase.

## You start with an empty shop

This repository has no demo data and no photos. The database migrations create the schema and three categories
(Sasirangan, Anyaman Purun, Rotan). Stores, products and their photos are added through the website.

The photo on the home page is a blank placeholder. To use your own, save it as `public/foto/hero-kerajinan.jpg`
and update its description (`alt`) in `src/app/(beranda)/page.tsx`. That file is listed in `.gitignore`;
remove the line if you deploy from Git and want the photo included.

## Run it locally

You need Node.js 24 or newer, Git and a Supabase project.

1. Clone the repository and run `npm install`.
2. Copy `.env.example` to `.env.local` and fill it in from Supabase, Project Settings, API Keys.
3. Link your Supabase project and apply the migrations:

   ```bash
   npx supabase link
   npx supabase db push
   ```

4. In Supabase, Authentication:
   - turn off email confirmation for a demo;
   - add `http://localhost:3000/auth/sandi` to Redirect URLs so the password reset works. Reset emails need your own SMTP server for real use.
5. Run `npm run dev` and open http://localhost:3000.

## Fill the shop

1. Register an account on the website, then make it an admin in the Supabase SQL Editor:

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

2. Register a second account and apply for a store at `/gabung`.
3. As the admin, approve the store at `/admin`.
4. As the seller, add products with photos at `/mitra/produk`.

## Checks

```bash
npm run lint
npm run build
node supabase/tests/schema-check.mjs   # schema, order flow and access rules in PGlite, no Docker needed
```

## Layout

| Folder | Contents |
|---|---|
| `src/app` | Pages and routes |
| `src/features` | Logic per feature: catalog, cart, orders, stores, products, reviews, admin |
| `supabase/migrations` | Schema, database functions and row level security. Apply all of them, in order |
| `supabase/tests` | Database checks |
| `docs` | Requirements, design, data model, task list and test results |

Keys belong in `.env.local`, which is never committed.

## License

The code is under the [MIT License](LICENSE). Payment and courier logos belong to their owners and are not covered by it.
