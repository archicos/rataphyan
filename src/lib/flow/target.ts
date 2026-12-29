import { addMonths, formatLongDate, formatMonth, monthOf, monthsBetween } from "../dates";
import { formatRupiah, formatShortRupiah } from "../money";
import { allocatedAmount, effective, isActive } from "./summary";
import type { Allocation, MonthPlan, Pocket, SavingsTarget, Transaction } from "./types";

/** Batas perkiraan, supaya target yang sangat jauh tidak dihitung tanpa akhir. */
const MAX_MONTHS = 600;

export type TargetPoint = {
  month: string;
  /** Saldo di akhir bulan itu. Null untuk bulan yang belum terjadi. */
  actual: number | null;
  /** Perkiraan mulai bulan berjalan sampai tenggat. Null untuk bulan yang sudah selesai. */
  projected: number | null;
};

export type TargetProgress = {
  saved: number;
  /** Persen sebenarnya, bisa lebih dari 100. */
  percent: number;
  closed: boolean;
  started: boolean;
  /** Saldo saat tenggat jika setoran mengikuti alokasi. */
  projected: number;
  /** Setoran dikurangi rencananya. Bulan berjalan yang belum disetor tidak dihitung kurang. */
  planDiff: number;
  /** Bulan target tercapai. Null jika sudah tercapai atau tidak bisa diperkirakan. */
  reachedIn: string | null;
  /** Setoran per bulan supaya tercapai tepat waktu. */
  needed: number;
  points: TargetPoint[];
};

export function targetProgress(input: {
  target: SavingsTarget;
  pocket: Pocket;
  allocations: Allocation[];
  plans: MonthPlan[];
  /** Transaksi pos lain diabaikan. */
  transactions: Transaction[];
  today: string;
}): TargetProgress {
  const { target, pocket, plans, transactions, today } = input;
  const allocations = input.allocations.filter((row) => row.pocket_id === pocket.id);
  const planFor = (month: string) => {
    const allocation = isActive(pocket, month) ? effective(allocations, month) : null;
    return allocation ? allocatedAmount(allocation, effective(plans, month)?.planned_income ?? 0) : 0;
  };

  const net = new Map<string, number>();
  for (const { pocket_id, type, amount, date } of transactions) {
    if (pocket_id !== pocket.id || date < target.start_date || date > target.deadline) continue;
    const month = monthOf(date);
    net.set(month, (net.get(month) ?? 0) + (type === "saving_out" ? -amount : amount));
  }

  const closed = today > target.deadline;
  const current = monthOf(today);
  const months = monthsBetween(monthOf(target.start_date), monthOf(target.deadline));

  let saved = target.opening_balance;
  let projected = target.opening_balance;
  let planDiff = 0;
  let savedBefore = target.opening_balance;
  const points: TargetPoint[] = months.map((month) => {
    const amount = net.get(month) ?? 0;
    const planned = planFor(month);
    const finished = closed || month < current;
    saved += amount;
    projected += finished ? amount : Math.max(planned, amount);
    if (finished) savedBefore += amount;
    // Bulan berjalan baru dinilai jika setorannya melebihi rencana atau ada penarikan bersih.
    if (finished) planDiff += amount - planned;
    else planDiff += amount < 0 ? amount : Math.max(amount - planned, 0);
    return {
      month,
      actual: finished || month === current ? saved : null,
      projected: finished ? null : projected,
    };
  });

  let reachedIn: string | null = null;
  if (saved < target.amount) {
    reachedIn = points.find((point) => (point.projected ?? 0) >= target.amount)?.month ?? null;
    let month = monthOf(target.deadline);
    let balance = projected;
    for (let count = 0; !closed && !reachedIn && count < MAX_MONTHS; count++) {
      month = addMonths(month, 1);
      balance += planFor(month);
      if (balance >= target.amount) reachedIn = month;
    }
  }

  const remaining = closed ? 0 : months.filter((month) => month >= current).length;
  return {
    saved,
    percent: (saved / target.amount) * 100,
    closed,
    started: today >= target.start_date,
    projected,
    planDiff,
    reachedIn,
    needed: remaining ? Math.max(Math.ceil((target.amount - savedBefore) / remaining), 0) : 0,
    points,
  };
}

/** Dibulatkan ke bawah, supaya 99,6% tidak terbaca sudah tercapai. */
export const wholePercent = (percent: number) => Math.floor(percent);

/** Kalimat untuk pengguna. Target yang tidak tercapai ditulis netral, bukan sebagai kegagalan. */
export function describeTarget(target: SavingsTarget, progress: TargetProgress) {
  const { saved, projected, closed, planDiff, reachedIn } = progress;
  const reached = saved >= target.amount;
  const percent = wholePercent(progress.percent);
  if (closed) {
    return {
      outlook: reached
        ? `Tercapai, terkumpul ${percent}%`
        : `Terkumpul ${percent}%, kurang ${formatShortRupiah(target.amount - saved)}`,
      reach: null,
      plan: null,
    };
  }
  const deadline = target.deadline.endsWith("-12-31")
    ? `akhir ${target.deadline.slice(0, 4)}`
    : formatLongDate(target.deadline);
  const inTime = reachedIn !== null && reachedIn <= monthOf(target.deadline);
  return {
    outlook: reached
      ? "Target sudah tercapai"
      : `Perkiraan ${deadline}: ${formatShortRupiah(projected)} dari ${formatShortRupiah(target.amount)} (${wholePercent((projected / target.amount) * 100)}%)`,
    reach: reached
      ? null
      : reachedIn
        ? `${inTime ? "Diperkirakan tercapai" : "Jika dilanjutkan, tercapai sekitar"} ${formatMonth(reachedIn)}`
        : "Isi alokasi pos ini untuk melihat perkiraan waktu tercapai",
    plan:
      planDiff === 0
        ? "Setoran sesuai rencana"
        : planDiff > 0
          ? `Setoran ${formatRupiah(planDiff)} di atas rencana`
          : `Setoran ${formatRupiah(-planDiff)} di bawah rencana`,
  };
}
