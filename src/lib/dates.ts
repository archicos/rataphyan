/** Tanggal hari ini di Jakarta, format YYYY-MM-DD. */
export function today(now = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(now);
}

/** Tanggal Jakarta dari waktu yang disimpan database. */
export const dateOf = (timestamp: string) => today(new Date(timestamp));

export const monthOf = (date: string) => date.slice(0, 7);

/** Bulan ditulis YYYY-MM di aplikasi dan sebagai tanggal 1 di database. */
export const firstDay = (month: string) => `${month}-01`;

export function addMonths(month: string, count: number): string {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + count, 1)).toISOString().slice(0, 7);
}

/** Tanggal ke-`day` di bulan itu, paling jauh hari terakhirnya. */
export function dayInMonth(month: string, day: number): string {
  const last = addDays(firstDay(addMonths(month, 1)), -1);
  const date = `${month}-${String(day).padStart(2, "0")}`;
  return date > last ? last : date;
}

/** Semua bulan dari `from` sampai `to`, termasuk keduanya. */
export function monthsBetween(from: string, to: string): string[] {
  const months = [];
  for (let month = from; month <= to; month = addMonths(month, 1)) months.push(month);
  return months;
}

export function addDays(date: string, count: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + count);
  return result.toISOString().slice(0, 10);
}

export function isDate(value: string): boolean {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const isMonth = (value: string) => isDate(`${value}-01`);

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("id-ID", { ...options, timeZone: "UTC" });
  return (date: string) => formatter.format(new Date(`${date}T00:00:00Z`));
};

export const formatDate = format({ weekday: "long", day: "numeric", month: "long" });
export const formatLongDate = format({ day: "numeric", month: "long", year: "numeric" });
export const formatShortDate = format({ day: "numeric", month: "short" });
const formatMonthDate = format({ month: "long", year: "numeric" });
export const formatMonth = (month: string) => formatMonthDate(firstDay(month));
const formatShortMonthDate = format({ month: "short" });
export const formatShortMonth = (month: string) => formatShortMonthDate(firstDay(month));
