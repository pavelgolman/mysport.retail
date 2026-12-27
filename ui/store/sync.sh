#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
REMOTE="mysport@frontend.mysport.global:/var/www/mysport.retail/store"

usage() {
  cat <<'EOF'
Usage:
  ./sync.sh              Build and sync loader and every theme
  ./sync.sh loader       Build and sync only the loader
  ./sync.sh <theme>      Build and sync only one theme, e.g. ./sync.sh nest
EOF
}

require_dist() {
  local dir="$1"
  local label="$2"

  if [[ ! -d "$dir/dist" ]]; then
    echo "Missing $label build: $dir/dist" >&2
    exit 1
  fi
}

build_dir() {
  local dir="$1"
  local label="$2"

  echo "Building $label..."
  (cd "$dir" && npm run build)
}

build_loader() {
  build_dir "$ROOT/loader" "loader"
}

build_theme() {
  local theme="$1"
  local dir="$ROOT/themes/$theme"

  if [[ ! -d "$dir" ]]; then
    echo "Unknown theme: $theme" >&2
    exit 1
  fi

  build_dir "$dir" "theme $theme"
}

each_theme() {
  local dir
  local theme
  local found=0
  local action="$1"

  for dir in "$ROOT"/themes/*; do
    [[ -d "$dir" ]] || continue
    theme="$(basename "$dir")"
    "$action" "$theme"
    found=1
  done

  if [[ "$found" -eq 0 ]]; then
    echo "No themes found in $ROOT/themes" >&2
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

target="${1:-all}"

case "$target" in
  -h|--help)
    usage
    ;;
  all)
    build_loader
    each_theme build_theme
    sync_loader
    each_theme sync_theme
    ;;
  loader)
    build_loader
    sync_loader
    ;;
  *)
    build_theme "$target"
    sync_theme "$target"
    ;;
esac
