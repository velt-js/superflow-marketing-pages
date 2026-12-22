// The tools the Superflow MCP server registers, and the ones it removed.
//
// Copied by hand on 21 Dec 2026 from the MCP package's own repository
// (superflow-mcp, published as @usesuperflow/mcp). This site cannot import
// that package at build time, so this file is the copy every MCP surface here
// reads:
//   - MCP_TOOLS: every row of docs/tools.md (generated there by
//     `pnpm docs:tools` from the server's tools/list), in the same order. The
//     mode is its "Read only" column: yes is "read", no is "write".
//   - REMOVED_MCP_TOOLS: the keys of REMOVED_TOOLS in src/tools/index.ts.
//     The server took these out on purpose; the jobs are done in the
//     Superflow portal instead.
//
// Every tool count on /mcp and /mcp.md is derived from MCP_TOOLS below, so no
// page states a number by hand. scripts/check-mcp-tools.mjs (run by
// `npm run score:site`) fails when an MCP surface names a tool that is not
// listed here, names a removed tool, or writes a tool count as a literal.
//
// To resync: update the two lists from the files named above, change the date
// in this comment, then run
//   node scripts/check-mcp-tools.mjs --source <path to the superflow-mcp checkout>
// which also compares this file with that checkout.
//
// Keep one tool per line in exactly this shape: the check script reads this
// file as text.

export type McpToolMode = "read" | "write";

type McpToolRow = {
  readonly name: `superflow_${string}`;
  readonly mode: McpToolMode;
};

export const MCP_TOOLS = [
  { name: "superflow_use_playbook", mode: "read" },
  { name: "superflow_get_me", mode: "read" },
  { name: "superflow_list_projects", mode: "read" },
  { name: "superflow_list_pages", mode: "read" },
  { name: "superflow_list_members", mode: "read" },
  { name: "superflow_list_statuses", mode: "read" },
  { name: "superflow_list_tags", mode: "read" },
  { name: "superflow_list_comments", mode: "read" },
  { name: "superflow_get_comment", mode: "read" },
  { name: "superflow_comment_stats", mode: "read" },
  { name: "superflow_export_comments", mode: "read" },
  { name: "superflow_create_comment", mode: "write" },
  { name: "superflow_update_comment", mode: "write" },
  { name: "superflow_resolve_comment", mode: "write" },
  { name: "superflow_reopen_comment", mode: "write" },
  { name: "superflow_add_reply", mode: "write" },
  { name: "superflow_update_reply", mode: "write" },
  { name: "superflow_delete_reply", mode: "write" },
  { name: "superflow_delete_comment", mode: "write" },
  { name: "superflow_bulk_update_comments", mode: "write" },
  { name: "superflow_list_failing_checks", mode: "read" },
  { name: "superflow_get_check_details", mode: "read" },
  { name: "superflow_get_site_score", mode: "read" },
  { name: "superflow_get_finding_source", mode: "read" },
  { name: "superflow_mark_check_fixed", mode: "write" },
  { name: "superflow_exclude_check", mode: "write" },
  { name: "superflow_include_check", mode: "write" },
  { name: "superflow_assign_check_owner", mode: "write" },
  { name: "superflow_reject_comment", mode: "write" },
  { name: "superflow_get_check_settings", mode: "read" },
  { name: "superflow_set_default_owners", mode: "write" },
  { name: "superflow_get_site_monitoring", mode: "read" },
  { name: "superflow_set_site_mode", mode: "write" },
  { name: "superflow_set_site_timezone", mode: "write" },
  { name: "superflow_list_forms", mode: "read" },
  { name: "superflow_set_form_testing", mode: "write" },
  { name: "superflow_run_site_care", mode: "write" },
  { name: "superflow_get_site_care_run", mode: "read" },
  { name: "superflow_get_project", mode: "read" },
  { name: "superflow_create_project", mode: "write" },
  { name: "superflow_update_project", mode: "write" },
  { name: "superflow_archive_project", mode: "write" },
  { name: "superflow_unarchive_project", mode: "write" },
  { name: "superflow_delete_project", mode: "write" },
  { name: "superflow_get_install_snippet", mode: "read" },
  { name: "superflow_verify_install", mode: "write" },
  { name: "superflow_get_page", mode: "read" },
  { name: "superflow_add_page", mode: "write" },
  { name: "superflow_remove_page", mode: "write" },
  { name: "superflow_list_guests", mode: "read" },
  { name: "superflow_create_status", mode: "write" },
  { name: "superflow_update_status", mode: "write" },
  { name: "superflow_reorder_statuses", mode: "write" },
  { name: "superflow_delete_status", mode: "write" },
  { name: "superflow_update_tag", mode: "write" },
  { name: "superflow_delete_tag", mode: "write" },
  { name: "superflow_merge_tags", mode: "write" },
  { name: "superflow_get_organization", mode: "read" },
  { name: "superflow_update_organization", mode: "write" },
  { name: "superflow_get_credit_usage", mode: "read" },
  { name: "superflow_list_activity", mode: "read" },
  { name: "superflow_get_team_analytics", mode: "read" },
  { name: "superflow_get_people_analytics", mode: "read" },
  { name: "superflow_get_all_time_analytics", mode: "read" },
  { name: "superflow_get_billing", mode: "read" },
  { name: "superflow_get_invoices", mode: "read" },
  { name: "superflow_get_notification_settings", mode: "read" },
  { name: "superflow_update_notification_settings", mode: "write" },
  { name: "superflow_list_agents", mode: "read" },
  { name: "superflow_get_agent", mode: "read" },
  { name: "superflow_create_agent", mode: "write" },
  { name: "superflow_update_agent", mode: "write" },
  { name: "superflow_delete_agent", mode: "write" },
  { name: "superflow_duplicate_agent", mode: "write" },
  { name: "superflow_list_agent_packs", mode: "read" },
  { name: "superflow_create_agent_pack", mode: "write" },
  { name: "superflow_update_agent_pack", mode: "write" },
  { name: "superflow_estimate_run", mode: "read" },
  { name: "superflow_run_agents", mode: "write" },
  { name: "superflow_get_run", mode: "read" },
  { name: "superflow_list_runs", mode: "read" },
  { name: "superflow_list_findings", mode: "read" },
  { name: "superflow_import_findings", mode: "write" },
  { name: "superflow_set_schedule", mode: "write" },
  { name: "superflow_list_schedules", mode: "read" },
  { name: "superflow_delete_schedule", mode: "write" },
] as const satisfies readonly McpToolRow[];

export const REMOVED_MCP_TOOLS = [
  "superflow_invite_member",
  "superflow_invite_guest",
  "superflow_create_api_key",
  "superflow_create_review_link",
  "superflow_list_review_links",
  "superflow_revoke_review_link",
  "superflow_set_site_webhook",
  "superflow_remove_member",
  "superflow_remove_guest",
  "superflow_get_payment_link",
  "superflow_list_integrations",
  "superflow_get_integration",
  "superflow_connect_integration",
  "superflow_post_to_slack",
  "superflow_push_comment",
  "superflow_list_api_keys",
  "superflow_revoke_api_key",
  "superflow_add_attachment",
] as const;

/** A tool name the server registers. A typo or a removed tool fails the type check. */
export type McpToolName = (typeof MCP_TOOLS)[number]["name"];

export const MCP_TOOL_COUNT: number = MCP_TOOLS.length;
export const MCP_READ_TOOL_COUNT: number = MCP_TOOLS.filter(
  (tool) => tool.mode === "read",
).length;
export const MCP_WRITE_TOOL_COUNT: number =
  MCP_TOOL_COUNT - MCP_READ_TOOL_COUNT;

const MODE_BY_NAME: ReadonlyMap<string, McpToolMode> = new Map(
  MCP_TOOLS.map((tool) => [tool.name, tool.mode]),
);

/** Whether a registered tool only reads ("read") or can change data ("write"). */
export function mcpToolMode(name: McpToolName): McpToolMode {
  return MODE_BY_NAME.get(name) ?? "write";
}
