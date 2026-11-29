#!/usr/bin/env bash
# Vaqtincha sinov hostingiga (Netlify) joylash. Faqat ichki sinov uchun (CLAUDE.md, 2-bo'lim).
#
# Token kodga yozilmaydi (CLAUDE.md, 10-bo'lim):
#  - bulut sessiyasida token muhit sozlamalaridagi «Network secrets» da (api.netlify.com) turadi,
#    tarmoq qatlami uni so'rovga o'zi qo'shadi;
#  - boshqa joyda: NETLIFY_AUTH_TOKEN muhit o'zgaruvchisi.
#
#   bash scripts/deploy_netlify.sh            # build + deploy
#   SITE_NAME=avanta-shchit bash scripts/deploy_netlify.sh
set -euo pipefail
cd "$(dirname "$0")/.."

API="https://api.netlify.com/api/v1"
SITE_NAME="${SITE_NAME:-avanta-shchit}"
ID_FILE="scripts/.netlify-site-id"   # sayt identifikatori (maxfiy emas), .gitignore da
AUTH=()
if [ -n "${NETLIFY_AUTH_TOKEN:-}" ]; then AUTH=(-H "Authorization: Bearer ${NETLIFY_AUTH_TOKEN}"); fi

npm run build
ZIP="$(mktemp -d)/site.zip"
(cd dist && python3 -c "import shutil,sys; shutil.make_archive(sys.argv[1][:-4], 'zip', '.')" "$ZIP")

if [ ! -s "$ID_FILE" ]; then
  echo "Netlify sayti yaratilmoqda: $SITE_NAME"
  RESP="$(curl -sS "${AUTH[@]}" -H 'Content-Type: application/json' -d "{\"name\":\"${SITE_NAME}\"}" "$API/sites")"
  SITE_ID="$(printf '%s' "$RESP" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("id",""))')"
  if [ -z "$SITE_ID" ]; then
    echo "Sayt yaratilmadi (nom band bo'lishi mumkin — SITE_NAME ni o'zgartiring): $RESP" >&2
    exit 1
  fi
  printf '%s' "$SITE_ID" > "$ID_FILE"
fi
SITE_ID="$(cat "$ID_FILE")"

echo "Joylanmoqda…"
RESP="$(curl -sS "${AUTH[@]}" -H 'Content-Type: application/zip' --data-binary "@$ZIP" "$API/sites/$SITE_ID/deploys")"
printf '%s' "$RESP" | python3 -c '
import json, sys
d = json.load(sys.stdin)
if "id" not in d:
    sys.exit("Joylanmadi: " + json.dumps(d)[:400])
print("Holat:", d.get("state"), "| Manzil:", d.get("ssl_url") or d.get("url"))
'
