#!/bin/sh
# Idempotent setup of a single Garage node through its admin API: layout, access key, bucket, permissions, public web mode
# and, when MEDIA_DOMAIN is set, a global alias so a full domain serves the bucket.
set -eu

: "${GARAGE_ADMIN_TOKEN:?}" "${STORAGE_ACCESS_KEY:?}" "${STORAGE_SECRET_KEY:?}"
ADMIN_URL="${GARAGE_ADMIN_URL:-http://garage:3903}"
BUCKET="${STORAGE_BUCKET:-platos}"
CAPACITY="${GARAGE_CAPACITY_BYTES:-1000000000}"
ZONE="${GARAGE_ZONE:-dc1}"
MEDIA_DOMAIN="${MEDIA_DOMAIN:-}"

api() {
  method="$1"; path="$2"; shift 2
  curl -sS -f -H "Authorization: Bearer $GARAGE_ADMIN_TOKEN" -H "Content-Type: application/json" \
    -X "$method" "$ADMIN_URL$path" "$@"
}

# Missing keys answer 400 and missing buckets 404, so only 200 means "exists"
exists() {
  [ "$(curl -s -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $GARAGE_ADMIN_TOKEN" "$ADMIN_URL$1")" = 200 ]
}

echo "==> Esperando a Garage..."
ATTEMPTS=0
until STATUS="$(api GET /v1/status 2>/dev/null)"; do
  ATTEMPTS=$((ATTEMPTS + 1))
  if [ "$ATTEMPTS" -ge 30 ]; then
    echo "!! Garage no respondió en $ADMIN_URL (revisa GARAGE_ADMIN_TOKEN y los logs de garage)" >&2
    exit 1
  fi
  sleep 1
done

NODE_ID="$(echo "$STATUS" | jq -r '.node')"
if [ "$(echo "$STATUS" | jq -r --arg id "$NODE_ID" '.nodes[] | select(.id == $id) | .role')" = null ]; then
  VERSION="$(echo "$STATUS" | jq -r '.layoutVersion')"
  api POST /v1/layout -d "[{\"id\":\"$NODE_ID\",\"zone\":\"$ZONE\",\"capacity\":$CAPACITY,\"tags\":[]}]" > /dev/null
  api POST /v1/layout/apply -d "{\"version\":$((VERSION + 1))}" > /dev/null
  echo "==> Layout aplicado"
fi

if ! exists "/v1/key?id=$STORAGE_ACCESS_KEY"; then
  api POST /v1/key/import \
    -d "{\"accessKeyId\":\"$STORAGE_ACCESS_KEY\",\"secretAccessKey\":\"$STORAGE_SECRET_KEY\",\"name\":\"app\"}" > /dev/null
  echo "==> Clave importada"
fi

if ! exists "/v1/bucket?globalAlias=$BUCKET"; then
  api POST /v1/bucket -d "{\"globalAlias\":\"$BUCKET\"}" > /dev/null
  echo "==> Bucket $BUCKET creado"
fi
BUCKET_INFO="$(api GET "/v1/bucket?globalAlias=$BUCKET")"
BUCKET_ID="$(echo "$BUCKET_INFO" | jq -r '.id')"

api POST /v1/bucket/allow \
  -d "{\"bucketId\":\"$BUCKET_ID\",\"accessKeyId\":\"$STORAGE_ACCESS_KEY\",\"permissions\":{\"read\":true,\"write\":true,\"owner\":true}}" \
  > /dev/null
api PUT "/v1/bucket?id=$BUCKET_ID" -d '{"websiteAccess":{"enabled":true,"indexDocument":"index.html"}}' > /dev/null

if [ -n "$MEDIA_DOMAIN" ] && ! echo "$BUCKET_INFO" | jq -e --arg d "$MEDIA_DOMAIN" '.globalAliases | index($d)' > /dev/null; then
  api PUT "/v1/bucket/alias/global?id=$BUCKET_ID&alias=$MEDIA_DOMAIN" > /dev/null
  echo "==> Alias $MEDIA_DOMAIN asignado"
fi

echo "==> Garage listo (bucket $BUCKET)"
