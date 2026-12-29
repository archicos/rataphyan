import type { Scope } from "./periods";

export const kindLabels = { task: "Tugas", goal: "Goal", event: "Acara" } as const;
export type TaskKind = keyof typeof kindLabels;

export const statusLabels = {
  not_started: "Belum mulai",
  ongoing: "Berjalan",
  completed: "Selesai",
  cancelled: "Batal",
} as const;
export type TaskStatus = keyof typeof statusLabels;

export type TaskMove = {
  from_scope: Scope;
  from_start: string;
  to_scope: Scope;
  to_start: string;
  moved_at: string;
};

export type Task = {
  id: string;
  title: string;
  details: string;
  kind: TaskKind;
  scope: Scope;
  period_start: string;
  status: TaskStatus;
  event_time: string | null;
  weekend: boolean;
  source_note_id: string | null;
  completed_at: string | null;
  created_at: string;
  task_moves: TaskMove[];
};
