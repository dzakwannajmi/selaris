# ERD and data dictionary

The executable source is every file in `supabase/migrations/`, in order.

## 1. Diagram

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "has a profile"
  PROFILES ||--o| STORES : "owns a store"
  PROFILES |o--o{ STORES : "reviews (admin)"
  STORES ||--o{ PRODUCTS : sells
  CATEGORIES ||--o{ PRODUCTS : groups
  PRODUCTS ||--o{ PRODUCT_IMAGES : "has pictures"
  PRODUCTS ||--o{ PRODUCT_SIZES : "has sizes"
  PROFILES ||--o{ ADDRESSES : saves
  PROFILES ||--o{ CART_ITEMS : keeps
  PRODUCTS ||--o{ CART_ITEMS : "is in carts"
  PROFILES ||--o{ ORDERS : places
  STORES ||--o{ ORDERS : receives
  ORDERS ||--|{ ORDER_ITEMS : contains
  PRODUCTS ||--o{ ORDER_ITEMS : "is ordered"
  ORDER_ITEMS ||--o| REVIEWS : "is rated"
  PROFILES ||--o{ REVIEWS : writes
  PRODUCTS ||--o{ REVIEWS : receives
  PROFILES ||--o{ FAVORITES : saves
  PRODUCTS ||--o{ FAVORITES : "is saved"

  AUTH_USERS {
    uuid id PK
  }
  PROFILES {
    uuid id PK, FK
    varchar full_name
    varchar phone
    user_role role
    text avatar_url
    boolean is_active "added"
    timestamptz created_at
  }
  STORES {
    uuid id PK
    uuid owner_id FK, UK
    varchar name UK
    varchar slug UK
    text description
    varchar city
    text address
    varchar contact_phone
    text payment_info "private"
    numeric shipping_fee
    text logo_url
    store_status status
    text status_reason "private"
    uuid reviewed_by FK "private"
    timestamptz reviewed_at "private"
    numeric rating_avg
    integer rating_count
    timestamptz created_at
  }
  CATEGORIES {
    smallint id PK
    varchar name UK
    varchar slug UK
    text description
  }
  PRODUCTS {
    uuid id PK
    uuid store_id FK
    smallint category_id FK
    varchar name
    text description
    numeric price
    integer stock
    integer sold_count
    boolean is_active
    boolean is_blocked "added"
    text blocked_reason "added"
    varchar material "added"
    varchar care "added"
    varchar color "added"
    varchar motif "added"
    varchar sku "added"
    timestamptz created_at
    timestamptz updated_at
  }
  PRODUCT_IMAGES {
    uuid id PK
    uuid product_id FK
    text image_path
    boolean is_primary
    smallint sort_order
    timestamptz created_at
  }
  PRODUCT_SIZES {
    uuid id PK
    uuid product_id FK
    varchar label
    integer stock
    smallint sort_order
  }
  ADDRESSES {
    uuid id PK
    uuid user_id FK
    varchar recipient_name
    varchar phone
    varchar street
    varchar district
    varchar city
    varchar province
    varchar postal_code
    timestamptz chosen_at
    timestamptz created_at
  }
  FAVORITES {
    uuid user_id PK, FK
    uuid product_id PK, FK
    timestamptz created_at
  }
  CART_ITEMS {
    uuid id PK
    uuid user_id FK
    uuid product_id FK
    varchar size_label "added"
    integer quantity
    boolean is_selected "added"
    timestamptz created_at
  }
  ORDERS {
    uuid id PK
    varchar order_code UK
    uuid buyer_id FK
    uuid store_id FK
    order_status status
    text status_reason "added"
    varchar recipient_name
    varchar recipient_phone
    text shipping_address
    numeric shipping_fee
    numeric total_amount
    varchar payment_method
    varchar payment_channel "added"
    text payment_info "added"
    text payment_proof_path
    timestamptz paid_at
    varchar tracking_number
    text notes
    timestamptz created_at
    timestamptz updated_at
  }
  ORDER_ITEMS {
    uuid id PK
    uuid order_id FK
    uuid product_id FK
    varchar product_name
    varchar size_label "added"
    numeric unit_price
    integer quantity
    numeric subtotal
  }
  REVIEWS {
    uuid id PK
    uuid order_item_id FK, UK
    uuid product_id FK
    uuid buyer_id FK
    smallint rating
    text comment
    boolean is_hidden
    timestamptz created_at
  }
```

## 2. Enums

The stored values are Indonesian.

| Type | Values |
|---|---|
| `user_role` | `buyer`, `seller`, `admin` |
| `store_status` | `menunggu_verifikasi` (awaiting verification), `aktif` (active), `ditolak` (rejected), `ditangguhkan` (suspended) |
| `order_status` | `menunggu_pembayaran` (awaiting payment), `menunggu_konfirmasi` (awaiting confirmation), `diproses` (processing), `dikirim` (shipped), `selesai` (completed), `dibatalkan` (cancelled) |

`payment_method` is limited text: `transfer_bank` or `dompet_digital` (e-wallet).

## 3. Rules

| Rule | Enforced by |
|---|---|
| One store per user | `UNIQUE (owner_id)` |
| Store names are unique regardless of case | `stores_name_lower_key` |
| One cart row per product and size | unique constraint on `cart_items` |
| One review per completed order item | `UNIQUE (order_item_id)` and policy `reviews_insert` |
| At most one main picture | `product_images_one_primary` |
| One size label per product | `UNIQUE (product_id, label)` |
| One favorite per user and product | primary key `favorites (user_id, product_id)` |
| No repeated SKU within a store | unique index `(store_id, sku)` |
| Stock of a sized product equals the sum of its sizes | triggers `product_sizes_sync_stock` and `products_guard_sized_stock` |
| Price above 0, stock not negative, rating 1 to 5 | `CHECK` |
| The address in use is the one last chosen or saved | order of `addresses.chosen_at` |
| Addresses on old orders do not change | copied as text into `orders.shipping_address` at checkout |
| Names and prices on old orders do not change | copied into `order_items` at checkout |
| Stock drops at checkout and returns on cancellation | `checkout`, `buyer_cancel_order`, `seller_update_order` |
| Store rating counts only reviews that are not hidden | trigger `reviews_refresh_rating` |

**Deleting.** Deleting a product removes its pictures and cart rows, but is refused once the product has been ordered.
A category in use cannot be deleted either. Users are deactivated with `is_active`, not deleted.

## 4. Columns added beyond the first design

| Column | Why |
|---|---|
| `profiles.is_active` | Admins must be able to deactivate users (FR-15) |
| `products.is_blocked`, `products.blocked_reason` | With `is_active` alone a seller could re-enable a moderated product |
| `orders.status_reason` | The buyer needs to know why a proof was rejected or an order cancelled |
| `cart_items.size_label`, `order_items.size_label` | The size the buyer chose (FR-18); empty for unsized products |
| `cart_items.is_selected` | Items ticked for checkout; ticked by default |
| `orders.payment_channel` | Bank or wallet chosen at checkout, for the simulated payment |
| `products.material`, `care`, `color`, `motif`, `sku` | Details entered by the seller (FR-19); `color` and `motif` feed the filters |
| `orders.payment_info` | The store account must not be public, and old orders must not change with it |

## 5. Access

| Table | Read | Write |
|---|---|---|
| `profiles` | Owner, admin | Owner: name, phone, avatar. Role and status only through functions |
| `stores` | Public when active; owner; admin; buyers with an order there | Owner: profile and account, except the name. Status only through functions |
| `categories` | Public | Admin |
| `products`, `product_images` | Public when product and store are active; owner; admin | Owner of an active store. Blocking only through functions |
| `product_sizes` | Same as its product | Only through `save_product` |
| `addresses` | Owner only; not sellers, not admins | Owner |
| `favorites` | Owner only | Active owner: add and remove |
| `cart_items` | Owner | Owner |
| `orders`, `order_items` | Buyer, that seller, admin | Only through functions |
| `reviews` | Public unless hidden | Buyer of a completed item; admins hide |

| Bucket | Path | Read | Upload |
|---|---|---|---|
| `product-images` (public) | `{user_id}/{uuid}.webp` | Everyone | Active users, own folder. Also used for store logos |
| `payment-proofs` (private) | `{order_id}/{uuid}.webp` | Buyer, that seller, admin | Buyer while payment is pending |

Both are limited to 2 MB, JPG, PNG or WebP. Logos share the product bucket because an applicant has no store yet.

## 6. What is and is not covered by the checks

`node supabase/tests/schema-check.mjs` runs 142 checks: the full order flow, rolled-back transactions and
cross-account access, on Postgres in PGlite. The `auth` and `storage` schemas there are stand-ins, so sign-in,
uploads and size limits have to be tested on real Supabase. Two truly concurrent checkouts are not covered
either, because PGlite has a single connection.
