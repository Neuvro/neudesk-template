#!/usr/bin/env bash
# What a pull request changes, for CI's step "What this changes" (.github/workflows/ci.yml). It reads the merge commit
# CI checks out (its first parent is what the change goes onto) and prints two lines for the steps after it:
#   publish=true   something people published in Neudesk: Neudesk's own branch (neudesk/p<number>) in this repository,
#                  with no code, package or workflow in it. Anything else, or any doubt, is false.
#   consent=false  the consent file isn't among the files it changes. Any doubt is true.
# BRANCH is the pull request's branch; SAME_REPO is "true" when the branch is in this repository, not a fork.
set -euo pipefail

consent_file='site/src/content/consent.json'   # neudesk.json's consent.file
# Never in a Neudesk publish: it writes content, media, downloads and the site's own settings files only.
code='(^|/)(package(-lock)?\.json|\.npmrc|\.nvmrc|neudesk\.json)$|\.(astro|[cm]?[jt]sx?|jsonc|css|html|sh|sql|ya?ml|toml)$|^\.github/'

publish=false
consent=true
if [[ "${SAME_REPO:-}" == true && "${BRANCH:-}" =~ ^neudesk/p[0-9]+$ ]] &&
  files=$(git -c core.quotePath=false diff --name-only --no-renames HEAD^1 HEAD) && [[ -n "$files" ]]; then
  grep -qE "$code" <<<"$files" || publish=true
  grep -qxF "$consent_file" <<<"$files" || consent=false
fi
echo "publish=$publish"
echo "consent=$consent"
