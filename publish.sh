#!/usr/bin/env bash
# publish.sh "what changed"      builds the game, checks it and puts it online
# publish.sh --check             only builds and checks, nothing is published
#
# The repository has two branches:
#   main       the project: everything in this folder that .gitignore does not leave out
#   gh-pages   the finished website and nothing else (dist/ without offline/). GitHub Pages shows this branch.
# It needs git and the GitHub command line (gh), logged in as the owner of the repository. A second run after a broken connection is
# no problem: whatever is online already is left as it is.
set -euo pipefail
cd "$(dirname "$0")"
stop() { echo "publish.sh stopped: $*" >&2; exit 1; }
[ $# -eq 1 ] && [ -n "$1" ] || { sed -n '2,3p' "$0" | sed 's/^# //'; exit 2; }
TRAILER="Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"

# ---------- 1. build and check ----------
bash build.sh
bash tests/start-check.sh
bash tests/nothing-private.sh
if [ "$1" = "--check" ]; then echo "publish.sh: everything is fine (this was only a check, nothing is published)"; exit 0; fi

# ---------- 2. the project -> main ----------
[ -e .git ] || stop "this folder is not the repository itself (there is no .git in it)"
[ "$(git symbolic-ref --short -q HEAD)" = main ] || stop "the branch main has to be checked out here"
git fetch -q origin
git merge-base --is-ancestor origin/main HEAD || stop "main on GitHub has something that is not here yet. Look at it first: git log HEAD..origin/main"
# nothing gets into the public repository by accident: a new thing in the main folder has to be one of these
for f in $(git ls-files --others --exclude-standard --directory | grep -E '^[^/]+/?$' | tr ' ' '?'); do
  case "${f%/}" in .editorconfig|.gitattributes|.gitignore|README.md|LICENSE|build.sh|publish.sh|docs|firebase|src|tests) ;; *) stop "there is something new in the main folder: $f. Delete it, put it into .gitignore, or commit it yourself";; esac
done
LOGIN=$(gh api user --jq .login); ID=$(gh api user --jq .id)
[ -n "$LOGIN" ] && [ -n "$ID" ] || stop "gh is not logged in (gh auth login)"
commit() { git -C "$1" -c user.name="$LOGIN" -c user.email="$ID+$LOGIN@users.noreply.github.com" commit -q "${@:2}"; }
git add -A
if git diff --cached --quiet; then echo "main: the project itself has not changed"; else
  git diff --cached --shortstat
  commit . -m "$1" -m "$TRAILER"
fi
git push -q origin main
FROM=$(git rev-parse --short HEAD)

# ---------- 3. the website -> gh-pages (in a second working folder, .publish, that is thrown away afterwards) ----------
rm -rf .publish; git worktree prune
git worktree add -q -f -B gh-pages .publish origin/gh-pages
find .publish -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -r dist/index.html dist/css dist/js .publish/
touch .publish/.nojekyll   # GitHub shall serve the files as they are
git -C .publish add -A
if git -C .publish diff --cached --quiet; then echo "gh-pages: the website has not changed"; else
  commit .publish -m "$1" -m "Built from main $FROM" -m "$TRAILER"
  git -C .publish push -q origin gh-pages
fi
git worktree remove --force .publish
echo "Published: https://$(echo "$LOGIN" | tr '[:upper:]' '[:lower:]').github.io/$(basename -s .git "$(git remote get-url origin)")/ (it takes about a minute until everybody sees it)"
