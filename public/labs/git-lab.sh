#!/usr/bin/env bash
set -euo pipefail

lab=$(mktemp -d)
cd "$lab"
git init -q -b main
git config user.name "FSDA Lab"
git config user.email "lab@example.test"
printf 'initial\n' > config.txt
git add config.txt
git commit -qm 'docs: initial test file'

printf 'in the index\n' > config.txt
git add config.txt
printf 'in the worktree\n' > config.txt

git status --short
git diff
git diff --staged
git restore config.txt
test "$(cat config.txt)" = 'in the index'
test -z "$(git diff -- config.txt)"
test -n "$(git diff --staged -- config.txt)"

git restore --source=HEAD --worktree config.txt
test "$(cat config.txt)" = 'initial'
test -n "$(git diff --staged -- config.txt)"
git restore --staged config.txt
test -z "$(git status --short)"
printf 'Git restore checks passed. Temporary repository: %s\n' "$lab"
