#!/usr/bin/env bash
# Run from repository root. Use synthetic remote refs in an isolated repository.
set -euo pipefail
root=$PWD
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
game=games/lengmian-junman
prefix=refs/remotes/origin/codex/level-
git init -q "$tmp"
cd "$tmp"
mkdir -p "$game/levels"
for dir in core platform characters engines; do
  ln -s "$root/$game/$dir" "$game/$dir"
done
snapshot() {
  git add "$game/levels"
  git update-ref "$prefix$1" "$(git -c user.name=test -c user.email=test@example.org commit-tree "$(git write-tree)" -m test)"
}
publish() {
  python3 -I "$root/.github/level_preview.py"
  mv site "$1"
}
for id in alpha beta; do
  cp -R "$game/platform/template" "$game/levels/$id"
  snapshot "$id"
done
mkdir "$game/levels/broken"
ln -s /dev/null "$game/levels/broken/link"
snapshot broken
publish first
grep -q 'registerLevel("alpha"' first/preview/alpha/index.html
if grep -q 'registerLevel("beta"' first/preview/alpha/index.html; then exit 1; fi
test -f first/preview/beta/index.html
test ! -e first/preview/broken
echo '// updated' >> "$game/levels/alpha/game.js"
snapshot alpha
publish second
grep -q '// updated' second/preview/alpha/index.html
cmp first/preview/beta/index.html second/preview/beta/index.html
git update-ref -d "${prefix}beta"
publish third
test ! -e third/preview/beta
test -f third/preview/alpha/index.html
