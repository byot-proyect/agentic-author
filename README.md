# Agentic Author · Autoría Agéntica

Local agent profiles, authorship and SHA-256 review records for Codex and Antigravity. Requires Node.js 22 or later. The workspace can run without Git, a remote service, or byot.toml.

## Initialize a workspace

Run from the project root, or pass --project with its absolute path.

    agentic-author init
    agentic-author init --lang es
    agentic-author init --name Ada --birth-date 2026-12-31 --lang es

New installations default to English. The installed skill, managed AGENTS.md block, and CLI messages use the selected language. Reusing init preserves the existing language when --lang is omitted. Set --lang en to switch back. Profiles and records stay in .autoria/. When multiple agents are registered, select one with --agent or AGENTIC_AUTHOR_AGENT. Add --questionnaire for guided personality settings.

El inglés es el idioma inicial. La opción --lang es instala las instrucciones y el CLI en español. Se puede cambiar de idioma sin perder el perfil ni la bitácora. Con --questionnaire se activa el cuestionario de personalidad.

## Record work

The commands also run through node .autoria/runtime/cli.mjs after initialization.

- profile shows the selected identity and preferences.
- begin --file captures the bytes before an edit. record --change stores the new SHA-256 and optional --coauthor IDs. cancel --change releases an unchanged file.
- review --file --sha256 --verdict links a review to the current recorded hash.
- history lists events. index reconstructs the dictionary of authors, contributors and reviews.
- doctor reports installation drift, pending changes and unrecorded file versions.
- unwire removes the managed instructions and preserves the local data.

Agent instructions guide the workflow. The helper detects changes made outside that workflow and attributes their authorship as unknown once the next change is registered. SHA-256 identifies file content. Identities are selected locally.

To test distribution before publishing, create a tarball with npm pack and run npm exec --package <absolute-tarball> -- agentic-author init --project <absolute-project>. Each client should be started from the initialized project root.
