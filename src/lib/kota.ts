/** Must match the check constraint on stores.city in the initial migration. */
export const KOTA = [
  "Kabupaten Balangan",
  "Kabupaten Banjar",
  "Kabupaten Barito Kuala",
  "Kabupaten Hulu Sungai Selatan",
  "Kabupaten Hulu Sungai Tengah",
  "Kabupaten Hulu Sungai Utara",
  "Kabupaten Kotabaru",
  "Kabupaten Tabalong",
  "Kabupaten Tanah Bumbu",
  "Kabupaten Tanah Laut",
  "Kabupaten Tapin",
  "Kota Banjarbaru",
  "Kota Banjarmasin",
] as const;

export type Kota = (typeof KOTA)[number];

/** For narrow cards: "Kabupaten Hulu Sungai Utara" becomes "Kab. Hulu Sungai Utara". */
export function shortCity(city: Kota): string {
  return city.replace("Kabupaten ", "Kab. ");
}
