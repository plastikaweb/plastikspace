#!/usr/bin/env bash
# META-60: installs what a Claude Code cloud session needs to commit, check and push here.
#
# A cloud session starts from a fresh clone on Ubuntu, with Node, jq and Chrome but nothing of this
# repo. This leaves: Yarn 4 through Corepack, node_modules, gitleaks (the pre-commit scans every
# commit), the PocketBase binary (tenant isolation), a local-only apps/eco-store/.env with made-up
# credentials, and Chrome where Playwright's `channel: 'chrome'` looks for it.
#
# It runs twice: from the setup script of the cloud environment, whose result is cached, and from
# the SessionStart hook (.claude/hooks/cloud-check.mjs), because the cached checkout may be older
# than the branch. What is in place is kept, so the second run takes seconds. It does not depend on
# the working directory. Setup and the text of the environment: documentation/claude-code.md
# "Cloud sessions".
#
# No real secret goes in here or in the cloud environment: the repo is public.
#
# Exit codes: 0 ready; 1 something is missing (each line with ❌ says what); 2 not a Linux machine.
set -uo pipefail

if [ "$(uname -s)" != "Linux" ]; then
  echo "cloud-setup.sh installs Linux binaries for cloud sessions. In a worktree, run tools/scripts/worktree-setup.cjs."
  exit 2
fi
cd "$(dirname "${BASH_SOURCE[0]}")/../.." || exit 1

GITLEAKS_VERSION=8.30.1
case "$(uname -m)" in
  x86_64 | amd64)
    GITLEAKS_ARCH=x64
    GITLEAKS_SHA256=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb
    PB_ARCH=amd64
    ;;
  aarch64 | arm64)
    GITLEAKS_ARCH=arm64
    GITLEAKS_SHA256=e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080
    PB_ARCH=arm64
    ;;
  *)
    echo "❌ No binaries for $(uname -m)"
    exit 1
    ;;
esac

# The variables of the cloud environment do not reach its setup script, so they are set here.
export NX_NO_CLOUD=true CYPRESS_INSTALL_BINARY=0 PUPPETEER_SKIP_DOWNLOAD=true
# Corepack takes Yarn from repo.yarnpkg.com, which the default network list leaves out; the npm
# registry has the same release.
export COREPACK_NPM_REGISTRY=https://registry.npmjs.org COREPACK_ENABLE_DOWNLOAD_PROMPT=0

WORK=$(mktemp -d "${TMPDIR:-/tmp}/cloud-setup.XXXXXX") || exit 1
trap 'rm -rf "$WORK"' EXIT

BIN_DIR=/usr/local/bin
if [ ! -w "$BIN_DIR" ]; then
  BIN_DIR="$HOME/.local/bin"
  mkdir -p "$BIN_DIR"
fi

download() {
  curl --fail --silent --show-error --location --retry 2 --connect-timeout 15 --max-time 120 \
    --output "$2" "$1"
}

install_packages() {
  local wanted actual
  wanted=$(node -p "require('./package.json').packageManager.split('@')[1].split('+')[0]") || return 1
  corepack enable || return 1
  actual=$(yarn --version) || return 1
  if [ "$actual" != "$wanted" ]; then
    echo "yarn is $actual, package.json asks for $wanted: another yarn comes before Corepack's in PATH"
    return 1
  fi
  yarn install --immutable
}

install_gitleaks() {
  [ "$(gitleaks version 2> /dev/null)" = "$GITLEAKS_VERSION" ] && return 0
  local archive="gitleaks_${GITLEAKS_VERSION}_linux_${GITLEAKS_ARCH}.tar.gz"
  download "https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/${archive}" \
    "$WORK/$archive" || return 1
  echo "$GITLEAKS_SHA256  $WORK/$archive" | sha256sum --check --quiet || return 1
  mkdir "$WORK/gitleaks" && tar -xzf "$WORK/$archive" -C "$WORK/gitleaks" gitleaks || return 1
  install -m 755 "$WORK/gitleaks/gitleaks" "$BIN_DIR/gitleaks" || return 1
  if ! command -v gitleaks > /dev/null; then
    echo "gitleaks is in $BIN_DIR, which is not in PATH"
    return 1
  fi
}

# The release that `yarn eco-store:pb:download` installs, from the same pin. Not that script: Node's
# fetch ignores the proxy of a cloud session.
install_pocketbase() {
  local dir=apps/eco-pocketbase/pocketbase pin=./apps/eco-pocketbase/scripts/pocketone-release.json
  local version sha256 archive
  version=$(node -p "require('$pin').version") || return 1
  sha256=$(node -p "require('$pin').sha256.linux_$PB_ARCH") || return 1
  # "0.0.1-alpha.17 (PocketBase 0.43.3)"
  case "$("$dir/pocketbase" --version 2> /dev/null)" in "$version "*) return 0 ;; esac
  archive="pocketone_${version}_linux_${PB_ARCH}.zip"
  download "https://github.com/pocketonehq/pocketone/releases/download/v${version}/${archive}" \
    "$WORK/$archive" || return 1
  echo "$sha256  $WORK/$archive" | sha256sum --check --quiet || return 1
  mkdir "$WORK/pocketone" || return 1
  if command -v unzip > /dev/null; then
    unzip -q "$WORK/$archive" pocketone -d "$WORK/pocketone" || return 1
  else
    python3 -I -m zipfile -e "$WORK/$archive" "$WORK/pocketone" || return 1
  fi
  install -m 755 "$WORK/pocketone/pocketone" "$dir/pocketbase"
}

write_env() {
  local file=apps/eco-store/.env
  [ -e "$file" ] && return 0
  cat > "$file" << 'EOF'
# Written by tools/scripts/cloud-setup.sh for a cloud session: a local PocketBase, made-up credentials.
POCKETBASE_ENV=development
POCKETBASE_DEV_URL=http://127.0.0.1:8090
POCKETBASE_DEV_ADMIN_EMAIL=cloud@example.invalid
POCKETBASE_DEV_ADMIN_PASSWORD=cloud-session-only
EOF
}

# guard.sh reads the calls with jq, and stands aside without it.
check_jq() {
  command -v jq > /dev/null || { echo "jq is missing: .claude/hooks/guard.sh guards nothing"; return 1; }
}

link_chrome() {
  local target=/opt/google/chrome/chrome source="${CHROME_PATH:-/usr/bin/google-chrome}"
  [ -x "$target" ] && return 0
  [ -x "$source" ] || { echo "no Chrome at $source"; return 1; }
  mkdir -p "$(dirname "$target")" && ln -sf "$source" "$target"
}

STEPS="install_packages install_gitleaks install_pocketbase write_env check_jq link_chrome"
for step in $STEPS; do
  (
    started=$SECONDS
    "$step" > "$WORK/$step.log" 2>&1
    echo "$? $((SECONDS - started))" > "$WORK/$step.status"
  ) &
done
wait

missing=0
for step in $STEPS; do
  read -r status seconds < "$WORK/$step.status"
  if [ "$status" = 0 ]; then
    echo "✓ $step (${seconds} s)"
  else
    missing=1
    echo "❌ $step failed (${seconds} s):"
    tail -n 25 "$WORK/$step.log" | sed 's/^/   /'
  fi
done
exit $missing
