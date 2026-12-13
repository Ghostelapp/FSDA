#!/usr/bin/env bash
# Run from a clean checkout in an authenticated Cloud Shell session.
set -euo pipefail
cd "$(dirname "$0")/.."
export npm_config_cache="$(mktemp -d)"
npm install --no-audit --no-fund
npm --prefix functions ci --no-audit --no-fund
node --import tsx --test functions/admob.test.ts functions/admobRewardLogic.test.ts functions/debugLab.test.ts
npm --prefix functions run typecheck
npx --yes firebase-tools@15 deploy --project fsda-1d673 --non-interactive \
  --only firestore:rules,functions:beginAdmobHeart,functions:verifyAdmobHeart,functions:claimActivityReward
