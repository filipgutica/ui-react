#!/usr/bin/env bash
# Lints the commit messages a push adds: `pnpm lint:commits <before> <after>`.
# The push that creates a branch has no `before` commit (GitHub sends all zeros), so every commit reachable from
# `after` is linted, the root commit included; `commitlint --from` would skip the root.
set -euo pipefail
before="$1"
after="$2"
if [[ "$before" =~ ^0+$ ]]; then
  for sha in $(git rev-list --reverse "$after"); do
    git log -1 --format=%B "$sha" | commitlint --verbose
  done
else
  commitlint --from "$before" --to "$after" --verbose
fi
