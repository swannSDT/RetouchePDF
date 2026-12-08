#!/usr/bin/env bash
# Applique la dernière version publiée de BentoPDF sur RetouchePDF.
#
# La version de BentoPDF sur laquelle le site est basé est notée dans
# UPSTREAM_VERSION. Le script calcule les changements entre cette version et
# la dernière publiée, puis les applique en gardant les modifications de
# RetouchePDF (fusion à 3 voies). Le dossier .github est ignoré : il est
# propre à ce dépôt.
#
# Sortie : UP_TO_DATE <version> | APPLIED <ancienne> -> <nouvelle>
#          | CONFLICTS (code 2) suivi des fichiers en conflit
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

current=$(tr -d '[:space:]' < UPSTREAM_VERSION)
if ! git remote get-url upstream >/dev/null 2>&1; then
  git remote add upstream https://github.com/alam00000/bentopdf.git
fi

latest=$(git ls-remote --tags --refs upstream \
  | sed 's#.*refs/tags/##' \
  | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' \
  | sort -V | tail -1)

if [ -z "$latest" ]; then
  echo "ERROR no upstream release found" >&2
  exit 1
fi
if [ "$latest" = "$current" ]; then
  echo "UP_TO_DATE $current"
  exit 0
fi

git fetch --no-tags --depth=1 upstream \
  "refs/tags/$current:refs/tags/upstream-$current" \
  "refs/tags/$latest:refs/tags/upstream-$latest"

patch=$(mktemp)
git diff --binary "upstream-$current" "upstream-$latest" -- . ':(exclude).github' > "$patch"

# Fichiers entièrement réécrits pour RetouchePDF : en cas de conflit, on garde
# notre version (les changements de BentoPDF dessus sont ignorés).
KEEP_OURS=(simple-index.html 404.html)

git apply --3way --index "$patch" || true
for f in "${KEEP_OURS[@]}"; do
  if git diff --name-only --diff-filter=U | grep -qx "$f"; then
    git checkout --ours -- "$f"
    git add "$f"
    echo "KEPT_OURS $f"
  fi
done
conflicts=$(git diff --name-only --diff-filter=U)
if [ -n "$conflicts" ]; then
  echo "CONFLICTS $current -> $latest"
  echo "$conflicts"
  exit 2
fi

echo "$latest" > UPSTREAM_VERSION
git add UPSTREAM_VERSION
echo "APPLIED $current -> $latest"
