#!/usr/bin/env bash
# Run from repository root. Use synthetic remote refs in an isolated repository.
set -euo pipefail
root=$PWD
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
game=games/lengmian-junman
prefix=refs/remotes/origin/level/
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
# A valid level on an unrelated or legacy branch must stay off Pages.
cp -R "$game/platform/template" "$game/levels/hidden"
git add "$game/levels/hidden"
hidden=$(git -c user.name=test -c user.email=test@example.org commit-tree "$(git write-tree)" -m hidden)
for ref in codex/level-hidden feat/hidden level/team/hidden; do
  git update-ref "refs/remotes/origin/$ref" "$hidden"
done
mkdir "$game/levels/broken"
ln -s /dev/null "$game/levels/broken/link"
snapshot broken
publish first
grep -q 'registerLevel("alpha"' first/preview/alpha/index.html
if grep -q 'registerLevel("beta"' first/preview/alpha/index.html; then exit 1; fi
test -f first/preview/beta/index.html
test ! -e first/preview/broken
test ! -e first/preview/hidden
echo '// updated' >> "$game/levels/alpha/game.js"
snapshot alpha
publish second
grep -q '// updated' second/preview/alpha/index.html
cmp first/preview/beta/index.html second/preview/beta/index.html
git update-ref -d "${prefix}beta"
publish third
test ! -e third/preview/beta
test -f third/preview/alpha/index.html

# Simulate main with a second published level and a draft.
mkdir .github
cp "$root/.github/main-previews.mjs" .github/
cp "$root/$game/build.mjs" "$game/"
cp -R "$root/$game/levels/upside-down-street" "$game/levels/"
mkdir "$game/levels-main"
mv "$game/levels/broken" "$game/levels-main/"
sed 's/"published": false/"published": true/' "$game/platform/template/level.json" > "$game/levels/alpha/level.json"
mv third site
(cd "$game" && node build.mjs && node ../../.github/main-previews.mjs)
grep -q '第 2 关' site/index.html
grep -q '草稿' site/index.html
grep -q 'level-alpha\.' site/game/index.html
if grep -q 'level-beta\.' site/game/index.html; then exit 1; fi
grep -q 'registerLevel("beta"' site/preview/main/beta/index.html
grep -q 'registerLevel("alpha"' site/preview/main/alpha/index.html
cmp site/preview/main/upside-down-street/index.html site/preview/upside-down-street/index.html
grep -q '"preview":true,"single":false' site/preview/alpha/index.html
grep -q '"preview":true,"single":true' site/preview/main/alpha/index.html
grep -q '"preview":false,"single":false' site/game/index.html
