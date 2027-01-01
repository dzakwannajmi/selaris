# Test results

Run on 31 December 2026 and 1 January 2027 against the sample data used by the live demo. All passed.
NFR-03 (usability with people) has not been run.

## Functional test cases

The steps are in [REQUIREMENTS.md](REQUIREMENTS.md#test-cases). Messages quoted below are the Indonesian on-screen text.

| ID | Actual result |
|---|---|
| TC-01 | Register, sign out and sign in again worked; the account name appears in the navigation |
| TC-02 | "Email atau kata sandi salah." (wrong email or password), stays on `/masuk` |
| TC-03 | Buyer redirected: `/admin` to `/`, `/mitra` to `/` |
| TC-04 | Another store's seller got "page not found", with no buyer data (HTTP 200) |
| TC-05 | 30 products shown, all in the Rotan category |
| TC-06 | "gigi haruan": 7 products; "zzzz": "no matching products" |
| TC-07 | 23 products matching category, city and price range; still 23 after reload |
| TC-08 | Validation message shown; filter not applied (all 117 products remain) |
| TC-09 | Price, stock, description, store, location and reviews shown; store profile opens |
| TC-10 | Quantity stops at the stock of 10; asking the database for 11 is refused (`STOK_TIDAK_CUKUP`) |
| TC-11 | Two orders, stock 10 to 9 and 5 to 4, cart empty |
| TC-12 | Buyer B got the last item; buyer A was told it is sold out and no order was created |
| TC-13 | JPG accepted (awaiting confirmation); PDF refused |
| TC-14 | Refused on the store name field: name already in use |
| TC-15 | Price 0 refused; with price 50,000 and a photo the product appears in the catalog |
| TC-16 | Awaiting payment, awaiting confirmation, processing, shipped, completed; the buyer sees the rejection reason |
| TC-17 | Order cancelled by the seller, stock 0 to 1 |
| TC-18 | Rejecting without a reason is prevented; after suspension the products leave the catalog and their pages are not found |
| TC-19 | 4-star review saved; the button disappears and a second save is refused by the database (code 23505) |
| TC-20 | Hidden review leaves the product page; store rating goes from 3.0 (2 reviews) to 4.0 (1 review) |
| TC-21 | 7 days Rp50,000 (1 order), 30 days Rp150,000 (2), 1 year Rp300,000 (3), matching the test orders. Two order dates were moved back in the database |
| TC-22 | Unpaid order cancelled, stock 4 to 5; an order with a proof has no cancel button and a direct request is refused (`STATUS_TIDAK_SESUAI`) |

## Non-functional

| Check | Actual result |
|---|---|
| NFR-01 filter speed | 20 filter attempts at 4 Mbps / 150 ms: median 0.05 s, 95th percentile 0.54 s, slowest 0.68 s |
| NFR-01 Lighthouse (mobile, median of 3) | Home: performance 99, LCP 1.98 s, accessibility 100. Catalog: 98, 2.31 s, 100. Filtered catalog: 99, 2.20 s, 100 |
| NFR-02 cross-account access | 12 attempts by guests, other buyers and other sellers: all refused or empty |
| NFR-02 secrets in the build | 18 JS/CSS files and 12 pages (2964 KB): no secret key, demo password or `service_role` |
| NFR-02 schema | `schema-check.mjs`: 142 checks passed, 0 failed |
| NFR-02 last item | Two concurrent checkouts for stock 1: one succeeded, one refused, final stock 0 |
| NFR-04 live site | Chrome 159 and WebKit 27.2, 87 views each at 360, 768 and 1280 px: no horizontal scroll, page errors or failed filters |
| NFR-04 local build | Same browsers, 81 views each: passed |

Firefox, Edge, Safari and physical phones have not been tested.

## Added features

| Feature | Actual result |
|---|---|
| Favorites and featured stores | 13 checks passed locally and again on the live site: guest, move into the account at sign-in, second browser, remove, from the cart, sign out |
| Catalog filters in the database | 49 catalog addresses gave the same counts, order and filter choices before and after |
| Product details from the seller | 10 checks passed locally: save, reload the form, duplicate SKU refused, shown on the product page and in filters, cleared again |
| Password reset | 12 checks passed locally; after SMTP was set up the reset email was delivered (checked by hand) |
