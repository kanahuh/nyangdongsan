#!/bin/sh
# Private loopback review on the development Mac. Keep the phone server and
# its build output separate. Do not use Supabase. Only --fast reads one secret:
# the OpenAI key, to draw with the paid image API. NYANG_PORTRAIT_CAP (달러)가
# 필요하고, 장부의 합계가 그 금액에 닿으면 더 그리지 않는다.
# 하루 횟수는 NYANG_PORTRAIT_DAILY(전체, 기본 6)와 NYANG_PORTRAIT_PER_PERSON(한 사람, 기본 3)으로 바꾼다.
# 하루 금액은 NYANG_PORTRAIT_DAILY_USD(달러, 기본 1)로 바꾼다. 총금액과 하루 금액 중 먼저 닿는 쪽에서 멈춘다.
set -eu
cd "$(dirname "$0")/.."
if [ -n "${VERCEL:-}" ]; then echo "로컬 개발 Mac에서만 열 수 있습니다." >&2; exit 1; fi
command -v codex >/dev/null
umask 077
mkdir -p .local
work="$(mktemp -d "${TMPDIR:-/tmp}/nyang-local-review.XXXXXXXX")"
cp -R app public package.json package-lock.json next.config.ts tsconfig.json "$work/"
cp -cR node_modules "$work/"
export NYANG_DB="${NYANG_DB:-$PWD/.local/portrait-review.sqlite}"
export NYANG_LOCAL_PORTRAITS=1 NEXT_TELEMETRY_DISABLED=1
unset SUPABASE_URL SUPABASE_SECRET_KEY OPENAI_API_KEY NYANG_PORTRAIT_FAST
if [ "${1:-}" = "--fast" ]; then
  : "${NYANG_PORTRAIT_CAP:?쓸 수 있는 금액(달러)을 NYANG_PORTRAIT_CAP에 적어 주세요.}"
  OPENAI_API_KEY="$(node -e 'const m=require("fs").readFileSync(".env","utf8").match(/^\s*OPENAI_API_KEY\s*=\s*["\x27“”]?([^\s"\x27“”]+)/m);process.stdout.write(m?m[1]:"")')"
  test -n "$OPENAI_API_KEY"
  export OPENAI_API_KEY NYANG_PORTRAIT_CAP NYANG_PORTRAIT_FAST=1
  export NYANG_PORTRAIT_LEDGER="$PWD/.local/portrait-ledger.jsonl"
  export NYANG_PORTRAIT_RIGS="$PWD/.local/portrait-rigs" NYANG_PORTRAIT_POSES="$PWD/scripts/photo-poses/poses.cjs"
fi
cd "$work"
exec npm run dev -- -H 127.0.0.1 -p "${PORT:-43377}"
