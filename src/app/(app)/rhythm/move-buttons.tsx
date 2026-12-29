import { ActionButton } from "@/components/action-button";
import { smallButton } from "@/components/ui";
import { presets, resolvePreset, samePeriod, type Preset } from "@/lib/rhythm/periods";
import { periodFrom } from "@/lib/rhythm/tasks";
import type { Task } from "@/lib/rhythm/types";
import { moveTask } from "./actions";

const targets: Preset[] = ["today", "tomorrow", "next_week", "next_month"];

export function MoveButtons({ task, today }: { task: Task; today: string }) {
  return targets
    .filter((target) => !samePeriod(resolvePreset(target, today), periodFrom(task)))
    .map((target) => (
      <ActionButton key={target} action={moveTask.bind(null, task.id, target)} className={smallButton}>
        {presets[target]}
      </ActionButton>
    ));
}
