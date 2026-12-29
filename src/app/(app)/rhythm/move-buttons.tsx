import { ActionButton } from "@/components/action-button";
import { presets, resolvePreset, samePeriod, type Preset } from "@/lib/rhythm/periods";
import { periodFrom } from "@/lib/rhythm/tasks";
import type { Task } from "@/lib/rhythm/types";
import { moveTask } from "./actions";

const targets: Preset[] = ["today", "tomorrow", "next_week", "next_month"];
export const smallButton =
  "min-h-11 rounded-lg border border-line bg-surface px-4 text-sm font-medium disabled:opacity-60";

export function MoveButtons({ task, today }: { task: Task; today: string }) {
  return targets
    .filter((target) => !samePeriod(resolvePreset(target, today), periodFrom(task)))
    .map((target) => (
      <ActionButton key={target} action={moveTask.bind(null, task.id, target)} className={smallButton}>
        {presets[target]}
      </ActionButton>
    ));
}
