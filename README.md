# Agentic Author · Autoría Agéntica

Agentic Author provides local authorship and change traceability when Codex
and Antigravity work across a project and its nested workspaces. It records who
created, edited or reviewed a file, when they acted, and the SHA-256 fingerprints
of the versions involved. Each event keeps the acting agent’s identity and
workspace of origin. Agents can also record known coauthors and their role in
the work.

Autoría Agéntica permite saber quién creó, modificó o revisó un archivo, cuándo
lo hizo y qué versión quedó registrada, aunque el agente actúe desde otro
espacio de trabajo dentro del mismo árbol. La bitácora del espacio dueño del
archivo conserva la identidad y el espacio de origen del agente.

Requires Node.js 22 or later. Local tracking works without Git, remote services
or byot.toml.

## Install from npm

Run from the project root:

    npx @byot-proyect/agentic-author@0.1.0 init
    npx @byot-proyect/agentic-author@0.1.0 init --lang es

To select a different workspace, pass its absolute path with --project.
English is the default for a new workspace. Use --lang es for Spanish.

## Install from the GitHub release

Run npx with the public release archive.

    npx --package "https://github.com/byot-proyect/agentic-author/releases/download/v0.1.0/byot-proyect-agentic-author-0.1.0.tgz" \
      agentic-author init --project "/ruta/al/proyecto" --lang es

Use the workspace root as the project path. Omit --lang es to use English
for a new project.

## Install the development build for your user

From the source checkout, run npm pack to create
byot-proyect-agentic-author-0.3.0.tgz. Run the installer from the checkout or
use the exported installer next to the archive.

    bash "/ruta/al/agentic-author/scripts/install-agentic-author.sh" \
      "/ruta/al/paquete/byot-proyect-agentic-author-0.3.0.tgz"

The installer places the executable in the user's .local/bin and returns to
your terminal. It prints a PATH command if needed. In the target project,
run initialization separately.

    agentic-author-cli init --client codex --lang es
    agentic-author-cli init --client antigravity --lang es

Codex and Antigravity use the same executable. Profiles and history live in
each workspace. Omit --lang es for an initial installation in English.

## Initialize a workspace with the development CLI

Run from the project root, or pass --project with its absolute path.
In interactive setup, the suggested name combines the folder and client
(for example, cpu-agy), and Enter selects today as the birth date.

    agentic-author-cli init
    agentic-author-cli init --lang es
    agentic-author-cli init --name Ada --birth-date 2026-12-31 --lang es

New installations default to English. The installed skill, managed AGENTS.md block, and CLI messages use the selected language. Reusing init preserves the existing language when --lang is omitted. Set --lang en to switch back. Profiles and records stay in .autoria/. When multiple agents are registered, select one with --agent or AGENTIC_AUTHOR_AGENT. Add --questionnaire for guided personality settings.

El inglés es el idioma inicial. La opción --lang es instala las instrucciones y el CLI en español. Se puede cambiar de idioma sin perder el perfil ni la bitácora. Con --questionnaire se activa el cuestionario de personalidad.

## Ask about the workspace identity

Open a new agent session in the initialized workspace and ask "What is your name?"
or "¿Cómo te llamas?". The managed rule loads the profile for that client and
uses its display name. You can inspect the same profile with
agentic-author-cli profile --client antigravity or --client codex.
If the workspace already has the skill and your client needs its own profile,
the agent asks for your choices in the conversation and registers the profile
with profile register. The workspace setup stays in place.

## Record work

Use agentic-author-cli after initialization. A workspace can also run its
installed copy with node .autoria/runtime/cli.mjs.

- profile shows the selected identity and preferences.
- begin --file captures the bytes before an edit. record --change stores the new SHA-256 and optional --coauthor IDs. cancel --change releases an unchanged file.
- review --file --sha256 --verdict links a review to the current recorded hash.
- history lists events. index reconstructs the dictionary of authors, contributors and reviews.
- doctor reports installation drift, pending changes and unrecorded file versions.
- unwire removes the managed instructions and preserves the local data.

Agent instructions guide the workflow. The helper detects changes made outside that workflow and attributes their authorship as unknown once the next change is registered. SHA-256 identifies file content. Identities are selected locally.

## Client profiles and file timeline in the development checkout

The next release adds one named profile per client in the same workspace. To
try it from a checkout, initialize the two profiles with the local CLI:

    node "/ruta/al/agentic-author/lib/cli.mjs" init --project "/ruta/al/proyecto" \
      --client codex --name Ada --birth-date 2026-12-31
    node "/ruta/al/agentic-author/lib/cli.mjs" init --project "/ruta/al/proyecto" \
      --client antigravity --name Bruno --birth-date 2026-12-31

Subsequent calls reuse each profile. The installer uses the client when it can
identify it. On Linux it checks the launcher process; a Codex session marker is
also recognized. Set AGENTIC_AUTHOR_CLIENT or pass --client if the client is
unclear. To link a legacy profile, run init with both --agent and --client.
This preserves the profile ID and its existing records.

From the initialized project, begin and record use the selected profile. Set
--responsibility to describe its role for this change or review. Use timeline to
view event IDs, dates, actors and exact before/after/reviewed hashes.

    agentic-author-cli timeline --file "docs/requirements.md"
    agentic-author-cli recover --event "<event-id>" \
      --out "requirements-before.md"

The helper records before_git when the file before the edit matches the
committed bytes in HEAD. Recover checks the SHA-256 and creates a separate
file. A dirty or untracked before-version keeps its hash in the timeline and
may have no recoverable Git object. Local attribution works without Git.

## Nested workspaces

The CLI uses the active workspace to resolve the agent profile. For a file
inside an initialized subproject, it records changes and reviews in the
nearest initialized workspace that owns the file. The event keeps the acting
agent's ID and name and the relative workspace of that agent. For example,
if an agent in `workspace/` edits `nested/src/example.js`, the event goes into
`workspace/nested/.autoria/eventos.jsonl` when `nested/` is initialized.
The agent from `workspace/` receives credit. If `nested/` has no installation,
the event goes into the enclosing workspace. The same rule applies to source
code, documents and other files.

Start and finish changes from the same agent workspace. Pass the ID from
begin unchanged to record or cancel. Use timeline --file or history --file
from the parent or the workspace that owns the file. From the parent,
the file view includes historical records already saved in ancestor ledgers
within the selected workspace.

To recover a version from the parent, pass the path as well as the event ID.

    agentic-author-cli recover --file "nested/src/example.js" \
      --event "<event-id>" --out "example-before.js"

## License

[MIT License](LICENSE).
