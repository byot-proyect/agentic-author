---
name: autoria-agentica
description: >-
  Record which agent creates, edits, or reviews workspace files and track
  exact SHA-256 versions without Git or a remote service.
---

# Agentic Authorship

Use the local CLI at .autoria/runtime/cli.mjs from the project root.

1. Run node .autoria/runtime/cli.mjs profile before editing or reviewing. Use
   --agent with the selected agent ID when the workspace has several profiles.
   Follow the profile's tone and preferences within the project's instructions.
2. Before creating or editing a file, run begin --file <path>. Keep its change ID,
   make the edit with your normal tools, then run record --change <id>.
   Use --coauthor <agent-id> only for a known contributor and repeat as needed.
   Use --note for a short description without private data.
   If you made no change, use cancel --change <id> to release the pending record.
3. For a review, inspect the current version, then run review --file <path>
   --verdict approved|changes-requested|commented with --sha256 set to the exact
   version you inspected. Use history --file <path> to find recorded versions.
4. Run doctor at handoff to surface unfinished changes. A drifted version is
   recorded with unknown authorship when the next registered change is saved.
   Keep missing evidence or incomplete records explicit.
