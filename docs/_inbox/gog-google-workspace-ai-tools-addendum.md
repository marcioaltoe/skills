# Evaluate the gog skill against the Google Workspace AI Tools Addendum

Backlog item, requested by Praetor on 2026-11-25 (ai-memory message `01a21453-04a4`). Evaluate before 2027-01-15; the addendum takes effect on 2027-02-01.

## Reported facts

Not yet verified in this repository.

- Agent-driven access to Gmail, Drive, Calendar, Docs and similar must use the Google Workspace MCP servers or the official Workspace CLI, with an OAuth client marked as an AI agent. Direct REST access by agents is limited to the Standard tier and may be restricted.
- Since 2026-11-11 the MCP servers reject unmarked clients, and an existing client cannot be marked.
- Sources: <https://workspace.google.com/terms/ai-tools/>, <https://developers.google.com/workspace/guides/quota-usage-tiers>, <https://developers.google.com/workspace/drive/release-notes>

## To decide

1. Whether agent use of the `gog` skills moves to the Workspace MCP or the official CLI, with a new OAuth client marked as an agent.
2. What stays on `gog`, such as scheduled routines that run without a model (inferred to be outside the rule).

If the migration costs money or changes how Marcio works, send a decision request to Praetor first. Quota and price need no action.
