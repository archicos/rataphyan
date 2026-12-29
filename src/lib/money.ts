export const MAX_AMOUNT = 999_999_999_999;

const number = new Intl.NumberFormat("id-ID");

/** 1250000 menjadi "Rp1.250.000". */
export const formatRupiah = (amount: number) =>
  `${amount < 0 ? "-" : ""}Rp${number.format(Math.abs(amount))}`;

const short = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

/** 60000000 menjadi "Rp60 jt". Hanya untuk ringkasan dan sumbu grafik. */
export function formatShortRupiah(amount: number): string {
  const size = Math.abs(amount);
  const [divisor, unit] = size >= 1e9 ? [1e9, " M"] : size >= 1e6 ? [1e6, " jt"] : size >= 1e3 ? [1e3, " rb"] : [1, ""];
  return `${amount < 0 ? "-" : ""}Rp${short.format(size / divisor)}${unit}`;
}

/** Menyisipkan titik ribuan saat pengguna mengetik. */
export function groupDigits(text: string): string {
  const digits = text.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12);
  return digits && number.format(Number(digits));
}

/** Membaca "1.250.000" atau "1250000". Null jika bukan rupiah bulat yang wajar. */
export function parseRupiah(text: string): number | null {
  const value = text.trim();
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(value)) return null;
  const amount = Number(value.replaceAll(".", ""));
  return amount <= MAX_AMOUNT ? amount : null;
}

/** Membaca persen 0 sampai 100, maksimal dua desimal, dengan koma atau titik. */
export function parsePercent(text: string): number | null {
  const value = text.trim().replace(",", ".");
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(value)) return null;
  return Number(value) <= 100 ? Number(value) : null;
}
