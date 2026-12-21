#!/bin/sh
# Private loopback review on the development Mac. Keep the phone server and
# its build output separate. Do not load project secrets or use Supabase.
set -eu
cd "$(dirname "$0")/.."
if [ -n "${VERCEL:-}" ]; then echo "로컬 개발 Mac에서만 열 수 있습니다." >&2; exit 1; fi
command -v codex >/dev/null
umask 077
mkdir -p .local
work="$(mktemp -d "${TMPDIR:-/tmp}/nyang-local-review.XXXXXXXX")"
cp -R app public package.json package-lock.json next.config.ts tsconfig.json "$work/"
cp -cR node_modules "$work/"
export NYANG_DB="$PWD/.local/portrait-review.sqlite"
export NYANG_LOCAL_PORTRAITS=1 NEXT_TELEMETRY_DISABLED=1
unset SUPABASE_URL SUPABASE_SECRET_KEY OPENAI_API_KEY
cd "$work"
exec npm run dev -- -H 127.0.0.1 -p 43377
