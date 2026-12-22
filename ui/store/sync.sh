#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
REMOTE="mysport@frontend.mysport.global:/var/www/mysport.retail/store"

usage() {
  cat <<'EOF'
Usage:
  ./sync.sh              Sync loader and every built theme
  ./sync.sh loader       Sync only the loader
  ./sync.sh <theme>      Sync only one theme, e.g. ./sync.sh nest
EOF
}

require_dist() {
  local dir="$1"
  local label="$2"

  if [[ ! -d "$dir/dist" ]]; then
    echo "Missing $label build: $dir/dist" >&2
    echo "Run npm run build in $dir" >&2
    exit 1
  fi
}

sync_loader() {
  require_dist "$ROOT/loader" "loader"
  rsync -av --delete --exclude themes "$ROOT/loader/dist/" "$REMOTE/"
}

sync_theme() {
  local theme="$1"
  local dir="$ROOT/themes/$theme"

  if [[ ! -d "$dir" ]]; then
    echo "Unknown theme: $theme" >&2
    exit 1
  fi

  require_dist "$dir" "theme $theme"
  rsync -av --delete "$dir/dist/" "$REMOTE/themes/$theme/"
}

sync_all_themes() {
  local dir
  local theme
  local found=0

  for dir in "$ROOT"/themes/*; do
    [[ -d "$dir" ]] || continue
    theme="$(basename "$dir")"
    sync_theme "$theme"
    found=1
  done

  if [[ "$found" -eq 0 ]]; then
    echo "No themes found in $ROOT/themes" >&2
    exit 1
  fi
}

target="${1:-all}"

case "$target" in
  -h|--help)
    usage
    ;;
  all)
    sync_loader
    sync_all_themes
    ;;
  loader)
    sync_loader
    ;;
  *)
    sync_theme "$target"
    ;;
esac
