export type Lang = "nb" | "en";
export type ProjectKind = "website" | "files";
export type Priority = "low" | "mid" | "high";
export type Device = "mobile" | "tablet" | "desktop";
export type CommentStatus = "open" | "in_progress" | "resolved";

export type Profile = {
  id: string;
  studio_name: string;
  logo_path: string | null;
  language: Lang;
  // Fra 20261201000002_plans_teams.sql (mangler før databaseoppdateringen er kjørt)
  plan?: "free" | "solo" | "byra";
  plan_renews_at?: string | null;
  custom_domain?: string | null;
  custom_domain_verified?: boolean;
  inbox_seen_at?: string | null;
  // Fra 20261201000009_stripe.sql
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
};

export type Project = {
  id: string;
  owner_id: string;
  name: string;
  client_name: string;
  client_email: string | null;
  staging_url: string | null;
  // Fra 20261216190000_project_kind.sql: nettside eller filer (logo, branding, trykk)
  kind?: ProjectKind;
  language: Lang;
  client_token: string;
  owner_token: string;
  embed_key: string;
  rounds_included: number;
  current_round: number;
  status: "active" | "archived";
  last_client_activity_at: string | null;
  last_reminder_at: string | null;
  reminder_days: number;
  created_at: string;
  // Fra 20261201000004_progress_inbox.sql (mangler før databaseoppdateringen er kjørt)
  phase?: number;
  phase_due?: string | null;
  launch_date?: string | null;
  messages_read_at?: string | null;
  // Fra 20261215232244_project_folders.sql
  folder_id?: string | null;
};

export type ProjectFolder = {
  id: string;
  owner_id: string;
  name: string;
  created_at: string;
};

export type Message = {
  id: string;
  project_id: string;
  author_role: "client" | "owner";
  author_name: string;
  body: string;
  created_at: string;
};

export type Followup = {
  id: string;
  owner_id: string;
  project_id: string | null;
  title: string;
  due_date: string;
  done_at: string | null;
  created_at: string;
};

export type FileRef = { path: string; name: string; size: number; type: string };

export type ChecklistItem = {
  id: string;
  project_id: string;
  page: string;
  title: string;
  hint: string | null;
  kind: "text" | "image" | "file";
  sort: number;
  content: string | null;
  files: FileRef[];
  done: boolean;
  updated_at: string;
};

export type Comment = {
  id: string;
  project_id: string;
  round: number;
  author_role: "client" | "owner";
  author_name: string;
  body: string;
  priority: Priority;
  status: CommentStatus;
  page_url: string;
  page_path: string;
  selector: string | null;
  text_snippet: string | null;
  text_before: string | null;
  text_after: string | null;
  x_pct: number | null;
  y_pct: number | null;
  viewport_w: number | null;
  device: Device | null;
  user_agent: string | null;
  screenshot_path: string | null;
  created_at: string;
  resolved_at: string | null;
  // Fra 20261201000008_review_features.sql
  assigned_to?: string | null;
  file_id?: string | null;
  page_no?: number | null;
  // Sekund i videoen lappen gjelder (bare lapper på video)
  time_sec?: number | null;
};

export type Approval = {
  id: string;
  project_id: string;
  page_path: string | null;
  round: number;
  approver_name: string;
  user_agent: string | null;
  ip: string | null;
  approved_at: string;
};

export const PRIORITIES: Priority[] = ["high", "mid", "low"];
export const PRIORITY_RANK: Record<Priority, number> = { high: 0, mid: 1, low: 2 };

export function isExtraRound(round: number, included: number) {
  return round > included;
}

// En lapp er «aktiv» til den er løst (både «åpen» og «under arbeid»).
export const isActive = (c: { status: CommentStatus }) => c.status !== "resolved";

export type ReviewFile = {
  id: string;
  project_id: string;
  owner_id: string;
  name: string;
  path: string;
  kind: "image" | "pdf" | "video";
  size: number;
  created_at: string;
};
