export type Label = { id: string; name: string };

export type Note = {
  id: string;
  body: string;
  label_id: string | null;
  pinned: boolean;
  archived_at: string | null;
  created_at: string;
};
