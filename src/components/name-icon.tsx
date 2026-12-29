import {
  Banknote, Bath, BedDouble, BookOpen, Bus, Car, Clapperboard, Coffee, CreditCard, Droplets, Dumbbell,
  Footprints, Gift, GraduationCap, HandHeart, HeartPulse, House, Landmark, Lightbulb, Moon, PiggyBank, Plane,
  ReceiptText, Repeat, Search, ShieldCheck, ShoppingBag, ShoppingBasket, SprayCan, Tag, TrendingUp, Utensils,
  Users, Wifi, Zap, type LucideIcon,
} from "lucide-react";

/** Kata dalam nama dan ikonnya. Yang pertama cocok dipakai, jadi yang khusus ditulis lebih dulu. */
const icons: [RegExp, LucideIcon][] = [
  [/orang ?tua|keluarga|\b(ibu|ayah|anak|istri|suami)\b/i, Users],
  [/sedekah|donasi|zakat/i, HandHeart],
  [/bahan|belanja dapur|groceries/i, ShoppingBasket],
  [/nongkrong|kopi|cafe|kafe/i, Coffee],
  [/makan|minum|masak/i, Utensils],
  [/listrik/i, Zap],
  [/\bair\b/i, Droplets],
  [/internet|wifi|indihome|pulsa/i, Wifi],
  [/tempat tinggal|rumah|sewa|\bkos/i, House],
  [/asuransi/i, ShieldCheck],
  [/langganan|subscription/i, Repeat],
  [/tagihan|bayar|pajak/i, ReceiptText],
  [/travel|liburan|jalan-jalan/i, Plane],
  [/transport|ojek|\bbus\b|kereta/i, Bus],
  [/mobil|motor|bensin/i, Car],
  [/hiburan|tonton|film|nonton/i, Clapperboard],
  [/course|kursus|kuliah/i, GraduationCap],
  [/belajar|baca|buku/i, BookOpen],
  [/invest|saham/i, TrendingUp],
  [/tabung|setor|dana darurat/i, PiggyBank],
  [/kartu kredit|cicilan/i, CreditCard],
  [/ibadah|doa|sholat|salat|gereja|masjid|ngaji/i, Landmark],
  [/mandi/i, Bath],
  [/jalan kaki|lari|jogging/i, Footprints],
  [/olahraga|gym|workout/i, Dumbbell],
  [/tidur/i, Moon],
  [/kamar/i, BedDouble],
  [/bersih|cuci|rapikan/i, SprayCan],
  [/sehat|obat|dokter/i, HeartPulse],
  [/\bide\b/i, Lightbulb],
  [/jelajah|explore/i, Search],
  [/hadiah|kado/i, Gift],
  [/beli|belanja/i, ShoppingBag],
  [/gaji|pemasukan|bonus/i, Banknote],
];

export function NameIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons.find(([pattern]) => pattern.test(name))?.[1] ?? Tag;
  return <Icon aria-hidden="true" className={`shrink-0 ${className ?? "size-5"}`} />;
}

/** Ikon di dalam kotak berwarna, untuk awal baris atau kartu. */
export function IconBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-soft text-accent transition-transform group-hover:scale-110 group-hover:-rotate-6">
      {children}
    </span>
  );
}
