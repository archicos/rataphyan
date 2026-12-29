import "server-only";
import { today as getToday } from "@/lib/dates";
import { getPlan, getSavings, getTargets } from "@/lib/flow/queries";
import { targetProgress } from "@/lib/flow/target";

/** Semua target dengan kemajuannya. Alokasi bulan depan ikut dibaca untuk perkiraan. */
export async function loadTargets() {
  const targets = await getTargets();
  if (!targets.length) return [];
  const [plan, transactions] = await Promise.all([getPlan("2099-12"), getSavings()]);
  const today = getToday();
  return targets.flatMap((target) => {
    const pocket = plan.pockets.find(({ id }) => id === target.pocket_id);
    return pocket
      ? [{ target, pocket, progress: targetProgress({ ...plan, target, pocket, transactions, today }) }]
      : [];
  });
}
