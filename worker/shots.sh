#!/bin/sh
# Keeps static/shots/ on the git branch "shots": `worker/shots.sh pull` or `worker/shots.sh push`.
# The branch always has a single commit, so old pictures don't pile up in the repository.
set -eu
cd "$(dirname "$0")/.."
mkdir -p static/shots
case "${1:-}" in
  pull)
    if ! git ls-remote --exit-code origin refs/heads/shots >/dev/null; then
      echo "There is no shots branch yet"
      exit 0
    fi
    git fetch -q --depth 1 origin refs/heads/shots
    rm -rf static/shots/large static/shots/small static/shots/index.json
    git archive FETCH_HEAD | tar -xf - -C static/shots
    ;;
  push)
    [ -s static/shots/index.json ] || { echo "static/shots is empty; run the sync first" >&2; exit 1; }
    temp=$(mktemp -d)
    trap 'rm -rf "$temp"' EXIT
    root=$(git rev-parse --absolute-git-dir)
    GIT_INDEX_FILE="$temp/index" git --git-dir="$root" --work-tree=static/shots add -A -f .
    tree=$(GIT_INDEX_FILE="$temp/index" git write-tree)
    commit=$(git commit-tree "$tree" -m "Screenshots")
    git push -q --force origin "$commit:refs/heads/shots"
    ;;
  *)
    echo "usage: worker/shots.sh pull|push" >&2
    exit 2
    ;;
esac
