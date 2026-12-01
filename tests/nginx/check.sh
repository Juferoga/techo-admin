#!/bin/sh
set -eu

base="http://127.0.0.1:${PORT}"
root=/usr/share/nginx/html

/docker-entrypoint.sh nginx -g 'daemon off;' > /tmp/nginx.log 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT

fail() {
  echo "fallo: $1" >&2
  cat /tmp/nginx.log >&2
  exit 1
}

fetch() {
  status=$(curl -s -D /tmp/headers -o /tmp/body -w '%{http_code}' "$base$1")
}

expect_status() {
  fetch "$1"
  [ "$status" = "$2" ] || fail "$1 respondió $status y se esperaba $2"
}

expect_header() {
  grep -iqF -- "$1" /tmp/headers || fail "falta la cabecera: $1"
}

expect_body() {
  grep -qF -- "$1" /tmp/body || fail "el cuerpo no contiene: $1"
}

attempt=0
until curl -fs -o /dev/null "$base/health"; do
  attempt=$((attempt + 1))
  [ "$attempt" -lt 50 ] || fail "nginx no arrancó"
  sleep 0.2
done

expect_status /health 200
expect_body '{"status":"UP"}'
expect_header 'Content-Type: application/json'

for route in / /tablero /contratos/nuevo /unidades/6b1f2c9e; do
  expect_status "$route" 200
  expect_body '<app-root>'
  expect_body 'Proyecto académico, no es un canal oficial de la Universidad Distrital'
  expect_header 'Cache-Control: no-cache'
done

for route in / /health /missing.js /api/units; do
  fetch "$route"
  expect_header "default-src 'self';"
  expect_header "connect-src 'self' ${S3_PUBLIC_ENDPOINT};"
  expect_header "img-src 'self' data: ${S3_PUBLIC_ENDPOINT};"
  expect_header "frame-ancestors 'none';"
  expect_header "script-src 'self'; style-src 'self'"
  expect_header 'X-Content-Type-Options: nosniff'
  expect_header 'X-Frame-Options: DENY'
  expect_header 'Referrer-Policy: no-referrer'
  expect_header 'Permissions-Policy: camera=()'
  expect_header 'Cross-Origin-Opener-Policy: same-origin'
  if grep -iqE '^Server: nginx/' /tmp/headers; then
    fail "la cabecera Server muestra la versión"
  fi
done

expect_status /missing.js 404
expect_status /api/units 404
expect_header 'Content-Type: application/problem+json'

script=$(basename "$(ls "$root"/main-*.js)")
expect_status "/$script" 200
expect_header 'Cache-Control: public, max-age=31536000, immutable'

expect_status /brand/udistrital-color.svg 200
expect_header 'Content-Type: image/svg+xml'

for font in Montserrat-SemiBold Montserrat-Bold Lato-Regular Lato-Bold; do
  expect_status "/fonts/$font.ttf" 200
  expect_header 'Content-Type: font/ttf'
done

for license in OFL-Montserrat OFL-Lato; do
  expect_status "/fonts/$license.txt" 200
  expect_body 'SIL OPEN FONT LICENSE'
done

if grep -qE '<style|<script>| on[a-z]+=|(src|href)="https?://' "$root/index.html"; then
  fail "index.html tiene contenido en línea o recursos externos"
fi
