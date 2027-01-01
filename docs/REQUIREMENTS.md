# System requirements

The "Where" column links each requirement to the code. Page names and on-screen text are Indonesian.

## Roles

| Role | May | May not |
|---|---|---|
| Visitor | Catalog, search, filter, product page, store profile | Cart and anything after it |
| Buyer (`buyer`) | Cart, checkout, payment proof, cancel an unpaid order, tracking, confirm receipt, review, edit profile, apply for a store | Seller and admin dashboards |
| Seller (`seller`) | Manage **their own** store, products and orders; see reviews and the summary | Other stores' data |
| Admin (`admin`) | Moderate stores, products and reviews; manage categories and users; see all orders | Change the contents of an order |

## Functional requirements

| ID | Priority | Requirement and acceptance criteria | Where |
|---|---|---|---|
| FR-01 | Must | Register with email and password, sign in, sign out. Wrong credentials are refused with a message | `/daftar`, `/masuk` |
| FR-02 | Must | Menus and data follow the role. Anyone not allowed is refused or redirected | `/mitra` and `/admin` layouts, RLS |
| FR-03 | Must | Paged catalog: main photo, name, price, store, location. Picking a category updates the list | `/katalog` |
| FR-04 | Must | A keyword is matched against name or description. An empty result shows a message | `/katalog?q=` |
| FR-05 | Must | Category, location, price range and store rating filters combine. A minimum above the maximum is refused with a message. There is a reset | filter panel |
| FR-06 | Must | Product: gallery, description, price, stock, reviews. Store: name, location, description, rating, products | `/produk`, `/toko` |
| FR-07 | Must | Add, change quantity (never above stock) and remove items. The total is correct | `/keranjang` |
| FR-08 | Must | Address and payment method are filled in, then one order per store with a unique code, stock reduced, payment instructions shown | checkout |
| FR-09 | Must | Upload a proof (image) on one's own order. The status is shown and follows the process. The buyer may cancel while payment is pending, and stock returns | `/pesanan` |
| FR-10 | Must | A store application is saved as "awaiting verification". A name already in use is refused | `/gabung` |
| FR-11 | Must | Add, edit, deactivate and delete products with photos. Price above 0, stock not negative. Visible once the store is active | `/mitra/produk` |
| FR-12 | Must | Confirm payment, change status, enter a tracking number, cancel. Cancelling returns stock | `/mitra/pesanan` |
| FR-13 | Must | Approve, reject (with a reason) and suspend stores. An inactive store and its products leave the catalog | `/admin/toko`, `/admin/produk` |
| FR-14 | Should | Rating 1 to 5, once per completed order item. The store rating is updated | `/pesanan/[kode]` |
| FR-15 | Should | Add and edit categories, deactivate users, hide reviews | `/admin/*` |
| FR-16 | Could | Number of orders per status and total completed sales for a period | `/mitra` |
| FR-17 | Could | Save and remove favorites with the heart icon. Kept in the account; a guest's list stays in the browser and moves over at sign-in | `/favorit`, product card, `/produk` |
| FR-18 | Could | Sized products (shirts) offer S to XL; a sold-out size cannot be picked; quantity never exceeds that size's stock | `/produk` |
| FR-19 | Could | The product page shows material, care, SKU, color and motif entered by the seller; empty ones are left out | `/produk` |
| FR-20 | Could | Extra filters for product type, size, color, motif and store; sort by newest, lowest or highest price | `/katalog` |
| FR-21 | Could | About, privacy, disclaimer, terms, shopping tips, help and contact pages open from the footer | footer |
| FR-22 | Could | A product image opens full screen, uncropped, and can be zoomed | `/produk` |
| FR-23 | Could | Save, edit and delete several addresses. The last one used is preselected in cart and checkout and can be changed there | checkout, `/keranjang` |
| FR-24 | Could | Reset the password through an emailed link, opened in the same browser | `/lupa-sandi`, `/atur-sandi` |

FR-17 to FR-24 were added after the first scope.

## Non-functional requirements

| ID | Target | How to show it |
|---|---|---|
| NFR-01 Performance | Main catalog content in 2.5 s; filter results in 3 s for 95% of requests; at least 100 products, 4G | Lighthouse mobile at least 80, 20 timed attempts in DevTools |
| NFR-02 Security | Supabase Auth, RLS on every table, the secret key never reaches the client, HTTPS | Cross-account negative tests, `schema-check.mjs`, search the build output for secrets |
| NFR-03 Usability | 80% of respondents finish without help, SUS at least 68, contrast 4.5:1, plain language | At least 5 respondents (buyers and sellers) |
| NFR-04 Compatibility | Last two versions of Chrome, Edge, Firefox and Safari; 360, 768 and 1280 px with no horizontal scroll | Manual testing |

## Behaviour from the use case scenarios

- Filters are kept in the page address, so they can be shared. The number of results is shown.
- If the database cannot be reached, show a message and a "try again" button.
- Not signed in at checkout: go to `/masuk`, then back to `/checkout`.
- If checkout fails halfway, no order is created and stock and cart are unchanged.
- A rejected store sees the reason and can fix and resubmit the application.
- If a photo upload fails, the product is not saved.
- A suspended store can still finish its running orders.
- A confirmation dialog appears before deleting a product, rejecting a store and cancelling an order.

## Test cases

| ID | FR | Steps | Expected result |
|---|---|---|---|
| TC-01 | FR-01 | Register, sign out, sign in | Signed in, name shown in the navigation |
| TC-02 | FR-01 | Sign in with a wrong password | Error message, stays on `/masuk` |
| TC-03 | FR-02 | A buyer opens `/admin` and `/mitra` | Redirected |
| TC-04 | FR-02 | Seller A opens store B's order by URL | Not found |
| TC-05 | FR-03 | Pick the Rotan category | Only rattan products |
| TC-06 | FR-04 | Search "gigi haruan", then "zzzz" | Matching products, then a not-found message |
| TC-07 | FR-05 | Combine category, location and price, then reload | All criteria met, filters survive |
| TC-08 | FR-05 | Minimum price 200,000, maximum 100,000 | Validation message, filter not applied |
| TC-09 | FR-06 | Open a product page, then the store profile | All FR-06 information shown |
| TC-10 | FR-07 | Raise the quantity above stock | Prevented |
| TC-11 | FR-08 | Check out items from two stores | Two orders, two codes, stock reduced, cart empty |
| TC-12 | FR-08 | Another buyer takes the last item before the order is placed | Message naming the item, no order |
| TC-13 | FR-09 | Upload a JPG proof, then a PDF | JPG accepted, PDF refused |
| TC-14 | FR-10 | Apply for a store with an existing name | Refused with a message on the name field |
| TC-15 | FR-11 | Add a product with price 0, then correct data with a photo | Refused, then visible in the catalog |
| TC-16 | FR-12 | Reject a proof, accept a proof, enter a tracking number | Status follows the flow |
| TC-17 | FR-12 | Cancel an order | Stock returns |
| TC-18 | FR-13 | Reject a store without a reason, then suspend an active store | Validation message, then its products leave the catalog |
| TC-19 | FR-14 | Review a completed order, then try again | Saved; no second attempt |
| TC-20 | FR-15 | Hide a review | Gone from the product, store rating recalculated |
| TC-21 | FR-16 | Change the summary period | Figures match the orders in that period |
| TC-22 | FR-09 | Cancel an unpaid order, then try one whose proof is uploaded | The first is cancelled and stock returns; the buyer cannot cancel the second |

Results are in [TEST-RESULTS.md](TEST-RESULTS.md).
