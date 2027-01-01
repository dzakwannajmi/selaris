import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Carousel } from "@/components/carousel";
import { ApparelIcon, CheckCircleIcon, HandshakeIcon, PinIcon, SearchIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { CraftPattern } from "@/components/product-illustration";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ProductThumb } from "@/components/product-thumb";
import { StoreAvatar } from "@/components/store-avatar";
import { button } from "@/components/ui/button";
import { getCategories, getFeaturedStores, getNewestProducts, getProductsByCategory } from "@/features/katalog/queries";
import { StoreRating } from "@/features/katalog/store-rating";
import type { CatalogProduct } from "@/features/katalog/types";

const ROW_SIZE = 12;

const VALUES = [
  { icon: HandshakeIcon, title: "Tumbuh bersama pengrajin", text: "Setiap toko dikelola sendiri oleh pengrajin atau usahanya." },
  { icon: CheckCircleIcon, title: "Karya buatan tangan", text: "Dikerjakan dengan tangan, jadi tiap barang bisa sedikit berbeda." },
  { icon: ApparelIcon, title: "Cerminan budaya Banua", text: "Sasirangan, purun, dan rotan khas Kalimantan Selatan." },
];

/* Pattern on each category tile; the name decides its colour. */
const TILE_PATTERN: Record<string, string> = { sasirangan: "Naga Balimbur", "anyaman-purun": "Purun", rotan: "Rotan" };

export default async function HomePage() {
  const [categories, newest, featured] = await Promise.all([getCategories(), getNewestProducts(ROW_SIZE), getFeaturedStores(4)]);
  const rows = await Promise.all(categories.map(async (category) => ({ ...category, products: await getProductsByCategory(category.slug, ROW_SIZE) })));
  // A category without anything to buy would only lead to an empty page.
  const filled = rows.filter((category) => category.products.length > 0);

  return (
    <>
      <SiteHeader landing />
      <main className="overflow-x-clip pb-20">
        <Hero />

        <nav aria-label="Kategori" className="wadah pt-6 pb-10">
          <ul className="grid grid-cols-3 gap-2 md:gap-4">
            {filled.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/katalog?kategori=${category.slug}`}
                  className="di-gelap relative isolate grid h-28 place-items-center overflow-hidden rounded-kartu px-2 text-center leading-tight font-medium text-kapas md:h-56 md:text-3xl md:tracking-tight"
                >
                  <svg className="absolute inset-0 -z-10 size-full" aria-hidden="true" focusable="false">
                    <defs><CraftPattern id={`kategori-${category.slug}`} category={category.slug} name={TILE_PATTERN[category.slug] ?? category.name} scale={1.6} /></defs>
                    <rect width="100%" height="100%" fill={`url(#kategori-${category.slug})`} />
                    <rect width="100%" height="100%" className="fill-tinta/60" />
                  </svg>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ProductRow title="Produk terbaru" href="/katalog" products={newest} />
        <FeaturedStores stores={featured} />
        {filled.map((category) => (
          <ProductRow key={category.slug} title={category.name} subtitle={category.description} href={`/katalog?kategori=${category.slug}`} products={category.products} />
        ))}
        <WhySelaris />
      </main>
      <SiteFooter />
    </>
  );
}

function Hero() {
  // On phones and tablets the photo sits above the text, so the clothes and bags at its edges stay in view.
  // From 1024 px it fills the section and the text goes over its plain middle.
  return (
    <section className="di-gelap relative isolate overflow-hidden bg-ulin-tua text-center text-kapas lg:grid lg:min-h-[clamp(34rem,46vw,46rem)] lg:place-items-center">
      <div className="relative aspect-4/3 w-full sm:aspect-video lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
        <Image
          src={process.env.HERO_IMAGE!}
          alt="Kemeja dan kain sasirangan serta tas anyaman purun di sebuah ruang pamer"
          fill
          preload
          sizes="100vw"
          className="object-cover object-[50%_65%]"
        />
        {/* Dark at the top for the menu, and on wide screens behind the text as well. */}
        <div className="absolute inset-0 bg-linear-to-b from-tinta/80 to-transparent to-45%" />
        <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_50%_80%_at_50%_55%,color-mix(in_srgb,var(--color-ulin-tua)_80%,transparent)_60%,transparent)] lg:block" />
      </div>
      <div className="mx-auto w-full max-w-4xl px-5 py-9 md:py-12 lg:pt-24">
        <h1 className="text-3xl leading-tight font-medium text-balance md:text-5xl">
          Kerajinan Banua, <span className="block">langsung dari tangan pengrajinnya</span>
        </h1>
        <p className="mt-4 text-balance md:text-lg">Sasirangan, anyaman purun, dan rotan dari Kalimantan Selatan.</p>
        <Form action="/katalog" role="search" className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full bg-kapas p-1.5 text-tinta">
          <input
            type="search"
            name="q"
            aria-label="Cari produk"
            placeholder="Cari kain, tas purun, lampit"
            maxLength={100}
            className="h-11 min-w-0 flex-1 rounded-full bg-transparent px-5 placeholder:text-abu"
          />
          <button type="submit" className="grid size-11 shrink-0 place-items-center rounded-full bg-ulin text-kapas transition-colors hover:bg-ulin-terang">
            <SearchIcon className="size-7" />
            <span className="sr-only">Cari</span>
          </button>
        </Form>
      </div>
    </section>
  );
}

function ProductRow({ title, subtitle, href, products }: { title: string; subtitle?: string; href: string; products: CatalogProduct[] }) {
  if (products.length === 0) return null;
  return (
    <section className="wadah py-10 text-center">
      <h2 className="text-3xl leading-tight font-medium md:text-4xl">{title}</h2>
      {subtitle && <p className="mt-2 text-abu">{subtitle}</p>}
      <div className="mt-7 text-left">
        <Carousel label={title}>
          {products.map((product) => (
            <li key={product.id}><ProductCard product={product} /></li>
          ))}
        </Carousel>
      </div>
      <Link href={href} className={`${button.pill} mt-7`}>
        Lihat semua<span className="sr-only"> {title}</span>
      </Link>
    </section>
  );
}

function FeaturedStores({ stores }: { stores: Awaited<ReturnType<typeof getFeaturedStores>> }) {
  if (stores.length === 0) return null;
  return (
    <section aria-labelledby="judul-toko" className="wadah py-10 text-center">
      <h2 id="judul-toko" className="text-3xl leading-tight font-medium md:text-4xl">Toko pilihan</h2>
      <p className="mt-2 text-abu">Rating tertinggi dari ulasan pembeli.</p>
      <ul className="mt-7 flex flex-wrap justify-center gap-4 text-left">
        {stores.map((store) => (
          <li key={store.slug} className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)]">
            <Link href={`/toko/${store.slug}`} className="flex h-full flex-col gap-4 rounded-kartu bg-kartu p-4">
              <div className="flex items-center gap-3">
                <StoreAvatar name={store.name} className="size-12 shrink-0" />
                <div className="min-w-0">
                  <h3 className="leading-snug font-medium">{store.name}</h3>
                  <p className="flex items-center gap-1 text-sm text-abu"><PinIcon className="size-4 shrink-0" /> {store.city}</p>
                </div>
              </div>
              <StoreRating average={store.ratingAvg} count={store.ratingCount} />
              <ul aria-hidden="true" className="mt-auto grid grid-cols-3 gap-2">
                {store.products.slice(0, 3).map((product) => (
                  <li key={product.id}>
                    <ProductThumb name={product.name} category={product.categorySlug} photo={product.photos[0]?.url ?? null} className="aspect-square w-full" sizes="120px" />
                  </li>
                ))}
              </ul>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function WhySelaris() {
  return (
    <section aria-labelledby="judul-nilai" className="wadah pt-16">
      <p className="text-center text-abu">Nilai kami</p>
      <h2 id="judul-nilai" className="mt-1 text-center text-3xl font-medium md:text-4xl">Mengapa Selaris?</h2>
      <ul className="mt-10 grid gap-7 md:grid-cols-3">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-full bg-pil"><Icon className="size-8" /></span>
            <div>
              <h3 className="font-medium">{title}</h3>
              <p className="text-abu">{text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-14 grid items-center gap-8 lg:grid-cols-[1.9fr_1fr]">
        {/* Stand-in until the team has a photo of craftspeople at work. */}
        <div className="relative aspect-4/3 overflow-hidden rounded-kartu md:aspect-video">
          <Image
            src={process.env.HERO_IMAGE!}
            alt=""
            fill
            sizes="(min-width: 1024px) 800px, 135vw"
            className="object-cover object-right"
          />
        </div>
        <div>
          <p className="text-abu">Tentang Selaris</p>
          <h3 className="mt-2 text-3xl leading-tight font-medium">
            Marketplace kerajinan Kalimantan Selatan, langsung dari pengrajinnya
          </h3>
          <p className="mt-4 text-abu">
            Selaris mempertemukan pembeli dengan toko pengrajin sasirangan, anyaman purun, dan rotan. Website ini
            dibuat sebagai proyek mata kuliah E-Commerce.
          </p>
          <Link href="/tentang" className={`${button.pill} mt-6`}>Lihat detail</Link>
        </div>
      </div>
    </section>
  );
}
