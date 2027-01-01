# Interface design

Everyday language, mobile first, friendly to craftspeople who are not used to apps. The website is in Indonesian,
so on-screen text is quoted as it appears.

## 1. Direction

**Modern and neutral.** White background, near-black text and buttons, light grey image boxes without borders,
pill-shaped buttons, centred section titles, a menu over the hero photo and a dark footer. Color comes only from
products, photos and craft patterns.

The page structure follows common marketplaces: scrolling product rows, a "why us" section, a filter panel and a
product page. No logos, photos or text from other sites are used.

**Signature: jelujur.** The dashed line of sasirangan stitching appears on product illustrations, category tiles and
order steps.

## 2. Tokens

`src/app/globals.css` is the source. The main colors:

```css
@theme {
  --color-kapas: #ffffff;        /* page */
  --color-kartu: #f7f7f7;        /* cards */
  --color-pil: #f1f1f1;          /* pills */
  --color-tinta: #141414;        /* text */
  --color-abu: #5f5f5f;          /* secondary text */
  --color-garis: #7d7d7d;        /* field borders */
  --color-garis-halus: #e5e5e5;  /* dividers */
  --color-ulin: #141414;         /* primary action */
  --color-rotan: #c69763;
  --color-kunyit-muda: #fbebc4;  /* waiting */
  --color-purun: #456032;        /* success */
  --color-bahaya: #c4161c;       /* danger */
  --color-sungai: #1d4f86;       /* in transit */

  --font-sans: var(--font-inter), system-ui, sans-serif;
  --radius-kontrol: 10px;
  --radius-kartu: 14px;
}
```

The `ulin` token names stay although the color is now black, so components did not all need renaming.

Measured contrast (target 4.5:1):

| Pair | Ratio |
|---|---|
| tinta on kapas | 18.4 |
| tinta on pil | 16.3 |
| abu on kapas | 6.4 |
| abu on kartu | 6.0 |
| abu on pil | 5.7 |
| kapas on ulin | 18.4 |
| bahaya on kapas | 6.0 |
| garis on kapas (field borders, minimum 3:1) | 4.1 |

Do not use `rotan` for text on light backgrounds (2.6). Rating stars always come with a number. `garis-halus` must
not be the only thing marking an input.

### Logo

`public/logo-selaris.svg`, 40 px tall in phone navigation and 48 px on desktop, alternative text "Selaris". It keeps
its brown color with no outline or white box, also over the hero photo and dark footer. Known risk: the word
"Selaris" is hard to read on those two dark backgrounds.

## 3. Type

**Inter** (SIL OFL) for everything, loaded through `next/font/google`. Weight 400 for body text, 500 for titles and
buttons, 600 for prices. Titles use -0.02em letter spacing. Scale: 14 (short labels), **16 body**, 18, 24, 30, 36,
48 px. Body line height 1.6.

## 4. Layout

Content is at most 1200 px wide: 4 columns on phones, 12 on desktop, spacing in multiples of 4 px. Breakpoints are
768 and 1024; tested at 360, 768 and 1280 px.

### Home

```text
+------------------------------------------+
| [logo]                  [Masuk / Daftar] |
+------------------------------------------+
|            Kerajinan Banua,              |  photo behind, menu on top
|    langsung dari tangan pengrajinnya     |
|        ( search field             O )    |
+------------------------------------------+
|  (Sasirangan) (Anyaman Purun) (Rotan)    |
|  Newest products            See all      |
|  < [card][card][card][card][card] >      |
|  Featured stores, then a row per category|
+---- Why Selaris? ------------------------+
|  three values with round icons           |
|  [photo]  | About Selaris                |
+---- dark footer -------------------------+
```

### Catalog

Each filter group is a collapsible card, with an "applied filters" card on top. Size, color and motif are check
boxes; store and location have a search box. On wide screens a choice applies at once, price through its own button.
On phones the filters open as a full-screen sheet with the apply button fixed at the bottom. Applied filters show as
labels that can be removed one by one. 24 products per page.

### Product page

Left: a swipeable gallery with arrows and a "1/2" counter, thumbnails underneath. Clicking a picture or "Perbesar"
opens it full screen; clicking again zooms to 2.5 times (`photo-viewer.tsx`). Right: a large price, store name and
rating, product name, shipping, quantity, "add to cart" and "buy now", three cards with reasons to shop (each opens
a dialog), then collapsible product information and reviews. Information holds the description, material and care,
then SKU, color, motif and category. Three scrolling rows follow: similar price, wearable items and the same
category. The rules are fixed, not personalised.

Discounts, vouchers, variants and return guarantees are left out because the system has no such features.

### Cart

Left: an address card, then one grey panel per store with a store tick box, shipping fee and a white card per item
(tick, photo, size, low-stock warning from 5 down, quantity, price, menu to move to favorites or delete). Right:
order totals and the checkout button. Only ticked items count. Below: best sellers from the categories in the cart.

### Checkout and orders

The header has only the logo and a link back to the cart. Left: address card, one panel per store, a note. Right:
payment method, totals and the order button. The address card opens a side panel to pick, add, edit or delete
addresses; the payment method is picked the same way. The order button opens whatever is still missing.

When items come from several stores the page **must** say that there will be that many orders and payments. This is
the most likely point of confusion for buyers.

Order steps: paid, processing, shipped, completed.

### Adding a product

Three steps: photo, details (name, category, description), then price and stock.

### Dashboards

Phones: bottom navigation with icons and text. Desktop: side menu (`src/components/dashboard-nav.tsx`). `/mitra`
opens on orders that need action, then sales figures. `/admin` opens on stores awaiting verification. Tables become
card lists below 768 px.

## 5. Components

| Component | Rule |
|---|---|
| Primary button | Pill, ulin background, 48 px, one per screen. While working it is disabled and its label changes |
| Secondary button | ulin outline |
| Danger button | bahaya background, only inside a confirmation dialog |
| Input | Label above, hint under the label, error under the field with `aria-describedby` |
| Shop navigation | Small account links above the cart icon, logo, search field. The home page has only the logo and one button |
| Product card | Square picture with a heart, store name, product name, price, city. Out of stock: grey picture, "Habis" label, listed after available products |
| Favorite | Heart icon on the picture, beside the buy button and in the header |
| Sizes | Boxes S to XL; selected has the ulin background, sold out is struck through |
| Toast | For action results, never for form errors |
| Keyboard focus | 3 px ulin outline, 2 px offset |
| Motion | The stitching on order steps draws once when the status changes, 400 ms. Off under `prefers-reduced-motion` |

Interface icons are **Google Material Symbols** (outlined, 400), copied into `src/components/icons.tsx`. Social and
payment logos come from other sources (Simple Icons and Wikimedia).

### Status badges

| Status | Label shown | Colors |
|---|---|---|
| `menunggu_pembayaran` | Menunggu pembayaran | tinta on kunyit-muda |
| `menunggu_konfirmasi` | Bukti sedang diperiksa | tinta on kunyit-muda |
| `diproses` | Sedang disiapkan | ulin on ulin-muda |
| `dikirim` | Dalam pengiriman | sungai on sungai-muda |
| `selesai` | Selesai | purun on purun-muda |
| `dibatalkan` | Dibatalkan | bahaya on bahaya-muda |

## 6. Writing

Clear verbs, sentence case, and the same action name from button to toast. Empty and error states say what happened
and offer one action, for example a reset button when a search finds nothing.

## 7. Photos

The repository ships without photos. Products without a picture show a drawn illustration labelled
"Foto menyusul" (photo coming). Use photos from the craftspeople, with permission, or freely licensed photos with the
source noted. Do not use pictures that carry a watermark or belong to another shop.

The home page photo is read from `public/foto/hero-kerajinan.jpg` when present. On phones and tablets it sits above
the text; from 1024 px it is the background with the text in the middle.
