#!/usr/bin/env bash

if [[ ${BASH_SOURCE[0]} != "$0" ]]; then
  printf '%s\n' 'Execute this installer with bash or directly from your terminal.' >&2
  return 2
fi

set -euo pipefail

if (( $# > 1 )); then
  printf '%s\n' 'Usage: install-agentic-author.sh [path-to-package.tgz]' >&2
  exit 2
fi

directory="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
prefix="${AGENTIC_AUTHOR_PREFIX:-$HOME/.local}"

if (( $# == 1 )); then
  package="$1"
else
  shopt -s nullglob
  packages=("$directory"/byot-proyect-agentic-author-*.tgz)
  if (( ${#packages[@]} != 1 )); then
    printf '%s\n' 'Provide a package path or place one Agentic Author .tgz beside the installer.' >&2
    exit 2
  fi
  package="${packages[0]}"
fi

if [[ "$prefix" != /* || ! -f "$package" ]]; then
  printf '%s\n' 'Use an absolute install prefix and an existing .tgz file.' >&2
  exit 2
fi

package="$(CDPATH= cd -- "$(dirname -- "$package")" && pwd -P)/$(basename -- "$package")"
npm install --global --prefix "$prefix" --offline --no-audit --no-fund "$package"

executable="$prefix/bin/agentic-author-cli"
test -x "$executable"
printf 'Installed: %s\n' "$executable"
case ":$PATH:" in
  *":$prefix/bin:"*) ;;
  *) printf 'For this terminal: export PATH=%q:"$PATH"\n' "$prefix/bin" ;;
esac
printf '%s\n' 'Run agentic-author-cli init from the project root when ready.'
