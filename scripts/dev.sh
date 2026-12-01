#!/usr/bin/env bash
# Starts the full dev environment: Postgres/Redis/Garage, backend, frontend. Ctrl+C stops backend and frontend; containers keep running.
# --lan exposes the frontend on 0.0.0.0 and prints a URL to open from a phone on the same network.
set -euo pipefail

LAN=false
for arg in "$@"; do
  case "$arg" in
    --lan) LAN=true ;;
    *) echo "Uso: $0 [--lan]" >&2; exit 1 ;;
  esac
done

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
LOG_DIR="$ROOT_DIR/.dev-logs"
BACKEND_LOG="$LOG_DIR/backend.log"

mkdir -p "$LOG_DIR"

# BSD sed (macOS) needs an explicit suffix after -i and GNU sed (Linux) rejects a separate empty one; an attached suffix works on both
sed_in_place() {
  local file="${*: -1}"
  sed -i.bak "$@" && rm -f "$file.bak"
}

if [ "$LAN" = true ]; then
  if command -v ipconfig > /dev/null 2>&1; then
    DEFAULT_IFACE="$(route -n get default 2>/dev/null | awk '/interface:/ {print $2}')"
    LAN_IP="$(ipconfig getifaddr "${DEFAULT_IFACE:-en0}" 2>/dev/null || true)"
  else
    LAN_IP="$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{for (i = 1; i < NF; i++) if ($i == "src") print $(i + 1)}')"
  fi
  if [ -z "$LAN_IP" ]; then
    echo "!! No pude detectar la IP de la red local. Conéctate a una red Wi-Fi e intenta de nuevo." >&2
    exit 1
  fi
  LAN_ORIGIN="http://$LAN_IP:5173"
fi

if [ ! -f "$BACKEND_DIR/.env" ]; then
  cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
fi

# Variables added after a developer's .env was created, and the retired MinIO ones.
# A missing final newline would glue the first appended variable onto the last existing line.
[ -n "$(tail -c 1 "$BACKEND_DIR/.env")" ] && echo >> "$BACKEND_DIR/.env"
while IFS= read -r line; do
  key="${line%%=*}"
  grep -q "^$key=" "$BACKEND_DIR/.env" || echo "$line" >> "$BACKEND_DIR/.env"
done < <(grep -E '^(STORAGE_|GARAGE_|APP_DEFAULT_ADMIN_)[A-Z_]+=' "$BACKEND_DIR/.env.example")
sed_in_place '/^MINIO_/d' "$BACKEND_DIR/.env"

ensure_secret() {
  local name="$1" value="$2"
  if [ -z "$(grep "^$name=" "$BACKEND_DIR/.env" | cut -d'=' -f2-)" ]; then
    echo "==> Generando $name en backend/.env (primera vez)..."
    sed_in_place "s|^$name=.*|$name=$value|" "$BACKEND_DIR/.env"
  fi
}
ADMIN_PASSWORD_IS_NEW=false
[ -z "$(grep '^APP_DEFAULT_ADMIN_PASSWORD=' "$BACKEND_DIR/.env" | cut -d'=' -f2-)" ] && ADMIN_PASSWORD_IS_NEW=true
ensure_secret APP_JWT_SECRET "$(openssl rand -hex 32)"
ensure_secret GARAGE_RPC_SECRET "$(openssl rand -hex 32)"
ensure_secret GARAGE_ADMIN_TOKEN "$(openssl rand -hex 32)"
ensure_secret STORAGE_ACCESS_KEY "GK$(openssl rand -hex 12)"
ensure_secret STORAGE_SECRET_KEY "$(openssl rand -hex 32)"
ensure_secret APP_DEFAULT_ADMIN_EMAIL "admin@cevicheria-salazar.com"
ensure_secret APP_DEFAULT_ADMIN_PASSWORD "Adm$(openssl rand -hex 8)1"

set -a
# shellcheck disable=SC1091
source "$BACKEND_DIR/.env"
set +a

if [ "$ADMIN_PASSWORD_IS_NEW" = true ]; then
  echo "==> Cuenta de administrador de desarrollo (se muestra solo esta vez; queda en backend/.env):"
  echo "    correo:     $APP_DEFAULT_ADMIN_EMAIL"
  echo "    contraseña: $APP_DEFAULT_ADMIN_PASSWORD"
fi

echo "==> Levantando Postgres, Redis y Garage..."
docker compose -f "$ROOT_DIR/docker-compose.dev.yml" up -d postgres redis garage

echo "==> Esperando a que Postgres acepte conexiones..."
until docker compose -f "$ROOT_DIR/docker-compose.dev.yml" exec -T postgres pg_isready -U salazar -d salazar_dev > /dev/null 2>&1; do
  sleep 1
done

# Run one at a time with --no-deps so each step's output and exit code reach this script
echo "==> Inicializando Garage y subiendo las fotos de ejemplo..."
docker compose -f "$ROOT_DIR/docker-compose.dev.yml" run --rm --no-deps --build --quiet-build garage-init
docker compose -f "$ROOT_DIR/docker-compose.dev.yml" run --rm --no-deps seed-images

echo "==> Iniciando el backend (log: $BACKEND_LOG)..."
(
  cd "$BACKEND_DIR"
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
  if [ "$LAN" = true ]; then
    export APP_CORS_ALLOWED_ORIGINS="${APP_CORS_ALLOWED_ORIGINS:+$APP_CORS_ALLOWED_ORIGINS,}$LAN_ORIGIN"
    export APP_FRONTEND_URL="$LAN_ORIGIN"
  fi
  exec ./mvnw spring-boot:run
) > "$BACKEND_LOG" 2>&1 &
BACKEND_PID=$!

cleanup() {
  echo
  echo "==> Deteniendo el backend..."
  kill "$BACKEND_PID" 2>/dev/null || true
  wait "$BACKEND_PID" 2>/dev/null || true
  echo "==> Deteniendo Postgres, Redis y Garage..."
  docker compose -f "$ROOT_DIR/docker-compose.dev.yml" stop postgres redis garage 2>/dev/null || true
}
trap cleanup EXIT

echo "==> Esperando a que el backend responda en :8080 (puede tardar ~30s)..."
ATTEMPTS=0
until curl -s -o /dev/null http://localhost:8080/swagger-ui/index.html; do
  ATTEMPTS=$((ATTEMPTS + 1))
  if [ "$ATTEMPTS" -ge 60 ]; then
    echo "!! El backend no respondió a tiempo. Últimas líneas del log:"
    tail -n 40 "$BACKEND_LOG"
    exit 1
  fi
  sleep 2
done
echo "==> Backend listo. Logs en vivo: tail -f $BACKEND_LOG"

cd "$FRONTEND_DIR"

if [ "$LAN" = true ]; then
  echo
  echo "==> Abre esto en tu celular (misma red Wi-Fi):"
  echo
  echo "    $LAN_ORIGIN"
  echo
  echo "==> Iniciando el frontend en 0.0.0.0 (pnpm dev --host)..."
  VITE_API_URL="http://$LAN_IP:8080/api" pnpm dev --host 0.0.0.0
else
  echo "==> Iniciando el frontend en http://localhost:5173/ (pnpm dev)..."
  pnpm dev
fi
