export type PocketKind = "spending" | "saving";
export type TransactionType = "expense" | "income" | "saving_in" | "saving_out";

export type Subcategory = { id: string; name: string; archived: boolean };

export type Pocket = {
  id: string;
  name: string;
  kind: PocketKind;
  archived_from: string | null;
  subcategories: Subcategory[];
};

export type AllocationValue = { amount: number | null; percent: number | null };
export type Allocation = AllocationValue & { pocket_id: string; month: string };
export type MonthPlan = { month: string; planned_income: number };

export type Transaction = {
  id: string;
  date: string;
  type: TransactionType;
  amount: number;
  pocket_id: string | null;
  subcategory_id: string | null;
  note: string;
  is_combined: boolean;
};

export const typeLabels: Record<TransactionType, string> = {
  expense: "Pengeluaran",
  income: "Pemasukan",
  saving_in: "Setor tabungan",
  saving_out: "Tarik tabungan",
};

/** Jenis pos yang cocok untuk suatu jenis transaksi. Null untuk pemasukan. */
export const pocketKindFor = (type: TransactionType): PocketKind | null =>
  type === "income" ? null : type === "expense" ? "spending" : "saving";

export type RecurringType = Exclude<TransactionType, "saving_out">;
export type RecurringItem = {
  id: string;
  name: string;
  type: RecurringType;
  amount: number;
  pocket_id: string | null;
  subcategory_id: string | null;
  day: number;
  start_month: string;
};
/** `transaction_id` null berarti dilewati. */
export type RecurringEntry = { item_id: string; month: string; transaction_id: string | null };

export type SavingsTarget = {
  id: string;
  name: string;
  pocket_id: string;
  amount: number;
  opening_balance: number;
  start_date: string;
  deadline: string;
};
