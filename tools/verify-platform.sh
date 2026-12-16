#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# MAREFIYAYE — Platform Verification
# Path: tools/verify-platform.sh
#
# Runs a sequence of curl checks against a target environment and prints
# PASS/FAIL for each. Usage:
#   ./tools/verify-platform.sh http://localhost:5000
#   ./tools/verify-platform.sh https://marefiyaye-api.vercel.app
# ─────────────────────────────────────────────────────────────────────────────

set -u
BASE="${1:-http://localhost:5000}"
COOKIE_JAR="/tmp/mrf-verify-cookies.txt"
PASS=0
FAIL=0

check() {
  local label="$1"
  local url="$2"
  local expected="$3"
  local method="${4:-GET}"

  local code
  if [ "$method" = "POST" ]; then
    code=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$url" -c "$COOKIE_JAR")
  else
    code=$(curl -s -o /dev/null -w "%{http_code}" "$url" -c "$COOKIE_JAR")
  fi

  if [ "$code" = "$expected" ]; then
    echo "✅ PASS  [$code] $label"
    PASS=$((PASS + 1))
  else
    echo "❌ FAIL  [got $code, want $expected] $label"
    FAIL=$((FAIL + 1))
  fi
}

echo ""
echo "══ MAREFIYAYE PLATFORM VERIFICATION ══"
echo "Target: $BASE"
echo ""

check "GET /health"               "$BASE/health"                200
check "GET /"                     "$BASE/"                      200
check "GET /api/v1/ping"          "$BASE/api/v1/ping"           200
check "GET /api/v1/config/public" "$BASE/api/v1/config/public" 200
check "GET /api/v1/listings"      "$BASE/api/v1/listings"       200
check "GET /api/v1/bank-accounts" "$BASE/api/v1/bank-accounts" 200
check "GET /api/v1/banners"       "$BASE/api/v1/banners"       200
check "GET /api/v1/broadcasts"    "$BASE/api/v1/broadcasts"    200
check "GET /api/v1/auth/me (no cookie → 401)" "$BASE/api/v1/auth/me" 401
check "GET unknown path → 404"    "$BASE/api/v1/definitely-not-a-route" 404

echo ""
echo "══ Summary: $PASS passed, $FAIL failed ══"
echo ""