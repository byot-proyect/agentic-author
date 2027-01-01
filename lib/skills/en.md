---
name: autoria-agentica
description: >-
  Answer questions about the active agent’s workspace name, birth date, and
  personality. Record agent authorship and reviews by exact file version.
---

# Agentic Authorship

Run agentic-author-cli from the project root. If the user executable is
unavailable, run the workspace copy with node .autoria/runtime/cli.mjs.

## Questions about your identity

For questions such as “What is your name?”, read the active profile before
answering. Use its display_name, birth_date, or personality as appropriate.
Use agentic-author-cli profile --client antigravity from Antigravity or
agentic-author-cli profile --client codex from Codex. If commands are unavailable, read the profile with the
matching client, in .autoria/agentes/. For an unbound profile, use a profile
ID specified for this session. If your profile is missing, suggest agentic-author-cli init --client codex
or agentic-author-cli init --client antigravity, matching your client. Use the
installed command in instructions for the user. Reply in the user's language. The client and model
are separate details and should be given accurately when requested.

## File workflow

1. Run agentic-author-cli profile before editing or reviewing. The
   workspace can bind one profile to Codex and another to Antigravity. If
   discovery is inconclusive, pass --client codex or --client antigravity.
   Initialize a missing client profile with the user's chosen name and birth
   date. Use --agent when the user explicitly selects an existing ID.
   Follow the selected profile's preferences within the project's instructions.
2. Before creating or editing a file, run begin --file <path>. Keep its change ID,
   make the edit with your normal tools, then run record --change <id>.
   Use --coauthor <agent-id> only for a known contributor and repeat as needed.
   Use --responsibility for the role in this task and --note for a short description without private data.
   If you made no change, use cancel --change <id> to release the pending record.
3. For a review, inspect the current version, then run review --file <path>
   --verdict approved|changes-requested|commented with --sha256 set to the exact
   version you inspected. Use history --file <path> to find recorded versions.
4. Run doctor at handoff to surface unfinished changes. A drifted version is
   recorded with unknown authorship when the next registered change is saved.
   Keep missing evidence or incomplete records explicit.

5. Use timeline --file <path> to find who changed an artifact, when, and its
   before and after hashes. When an event has before_git, recover --event <id>
   --out <new-path> can write the exact pre-change bytes to a separate file.
   The helper verifies the SHA-256. Recovery needs that Git object locally.
