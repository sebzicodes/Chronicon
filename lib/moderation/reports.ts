// Report reasons and kinds, shared by the Report button and the server
// (lib/server/reports.ts). See documentation/moderation.md, "Reports".

export const REPORT_REASONS = [
  { id: "sexual", label: "Sexual content" },
  { id: "hateful", label: "Hateful" },
  { id: "harassment", label: "Harassment or bullying" },
  { id: "spam", label: "Spam" },
  { id: "minor-safety", label: "A child's safety" },
  { id: "other", label: "Something else" },
] as const

export type ReportReason = (typeof REPORT_REASONS)[number]["id"]

/** What's being reported, which decides how it's hidden. */
export type ReportKind =
  "content" | "dungeon-entry" | "profile" | "photo" | "post" | "message"

export function isReportReason(value: unknown): value is ReportReason {
  return REPORT_REASONS.some((r) => r.id === value)
}
