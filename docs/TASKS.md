# Work plan

The order between phases follows their dependencies.

## Phase 0: Foundation

- [x] **T0.1 Scaffold** with Next.js, Tailwind, Supabase and PGlite.
- [ ] **T0.2 Tokens and base components.** Buttons and empty states are done; confirmation dialogs, toasts and badges are added where used.
- [ ] **T0.3 Page shell.** Navigation, footer, not-found, error, loading and formatting helpers.

## Phase 1: Data and accounts

- [x] **T1.1 Supabase** project, schema and storage buckets.
- [x] **T1.2 Supabase clients and types.** Types are generated with
  `npx supabase gen types --remote --schema public > src/lib/supabase/types.ts`.
- [x] **T1.3 Accounts (FR-01, FR-02).** Every page under `/mitra` and `/admin` calls `requireRole` itself: a check in the layout alone still sends the page content.
- [x] **T1.4 Sample data** for the live demo. The data and its loader are not part of the repository.

## Phase 2: Public catalog

- [x] **T2.1 Catalog, search and filters.**
- [ ] **T2.2 Product page and store profile.** Done with sample data; real photos are still missing.
- [x] **T2.3 Home page** with categories, featured stores and newest products from the database.

## Phase 3: Sellers and admins

- [x] **T3.1 Apply as a seller (FR-10),** including fixing a rejected application.
- [x] **T3.2 Store moderation (FR-13).**
- [x] **T3.3 Product management (FR-11).** Three-step form, photos compressed in the browser.

## Phase 4: Orders

- [x] **T4.1 Cart (FR-07),** grouped per store, with sizes.
- [x] **T4.2 Checkout (FR-08)** through the `checkout` database function.
- [x] **T4.3 Buyer orders (FR-09).** Simulated payment, proof upload, cancel before paying.
- [x] **T4.4 Seller orders (FR-12).**
- [x] **T4.5 Saved addresses (FR-23).**

## Phase 5: Extras

- [x] **T5.1 Reviews (FR-14).**
- [x] **T5.2 Moderation of products and reviews, categories, users and order monitoring (FR-13, FR-15).**
- [x] **T5.3 Sales summary (FR-16).**
- [x] **T5.4 Favorites in the database (FR-17).** Guests still use the browser.
- [x] **T5.5 Stock per size (FR-18).**
- [x] **T5.6 Material, care, color, motif and SKU entered by the seller (FR-19).**
- [x] **T5.7 Type, size, color, motif and store filters and sorting in the database query (FR-20).**

## Phase 6: Release and proof

- [x] **T6.1 Deploy to Vercel.** Only the two `NEXT_PUBLIC_*` variables. `.vercelignore` controls what is uploaded; `vercel.json` places functions in Frankfurt (`fra1`), the region of the database. Apply database migrations first.
- [x] **T6.2 Run TC-01 to TC-22 on the deployed app.** See [TEST-RESULTS.md](TEST-RESULTS.md).
- [ ] **T6.3 NFR-01, 02, 04.** Done except Firefox, Edge, Safari and phones.
- [ ] **T6.4 NFR-03.** Done by people: at least 5 respondents and the SUS questionnaire.
