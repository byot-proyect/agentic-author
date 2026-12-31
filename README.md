# Agentic Author · Autoría Agéntica

Local agent profiles, authorship and SHA-256 review records for Codex and Antigravity. Requires Node.js 22 or later. The workspace can run without Git, a remote service, or byot.toml.

## Install from the GitHub release

With GitHub CLI authenticated as an account that can access the repository,
download the release archive and start the installer with npx.

    gh release download v0.1.0 --repo byot-proyect/agentic-author \
      --pattern "byot-proyect-agentic-author-0.1.0.tgz" --dir "/ruta/al/paquete"
    npx --package "/ruta/al/paquete/byot-proyect-agentic-author-0.1.0.tgz" \
      agentic-author init --project "/ruta/al/proyecto" --lang es

Use the workspace root as the project path. Omit --lang es to use English
for a new project.

## Install from a local package

From the Agentic Author source directory, run npm pack. It produces
byot-proyect-agentic-author-0.1.0.tgz. You can install the CLI or run it directly from the
tarball.

    npm install --global "/ruta/al/paquete/byot-proyect-agentic-author-0.1.0.tgz"
    agentic-author init --project "/ruta/al/proyecto" --lang es

    npm exec --package "/ruta/al/paquete/byot-proyect-agentic-author-0.1.0.tgz" -- \
      agentic-author init --project "/ruta/al/proyecto" --lang es

Omit --lang es for an initial installation in English. After initialization,
the skill and its helper run locally in the project.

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

## Publish for npx

The package name is @byot-proyect/agentic-author. Confirm the npm account
can publish to the @byot-proyect scope before releasing a version.

Inspect the package contents with npm pack --dry-run and test the resulting
tarball locally. For a scoped public release, run npm publish --access public
from the package root once publication is approved. Users can then invoke a
fixed release with npx.

    npx --package "@byot-proyect/agentic-author@0.1.0" \
      agentic-author init --project "/ruta/al/proyecto" --lang es

See [publishing scoped packages](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages/)
and [npx](https://docs.npmjs.com/cli/v11/commands/npx/).

## License

[MIT License](LICENSE).
