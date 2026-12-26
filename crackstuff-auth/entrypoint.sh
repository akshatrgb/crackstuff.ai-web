#!/bin/bash
# Turns a postgresql://user:password@host/db?params URL (as Neon provides) into Keycloak's settings, then starts.
set -eu

url="${DATABASE_URL_UNPOOLED:-${DATABASE_URL:?set DATABASE_URL}}"
rest="${url#*://}"
auth="${rest%%@*}"
location="${rest#*@}"
export KC_DB_USERNAME="${auth%%:*}"
export KC_DB_PASSWORD="${auth#*:}"
# channel_binding is a libpq option the Java driver does not take.
location="${location//&channel_binding=require/}"
export KC_DB_URL="jdbc:postgresql://${location}"

# The import only creates the realm when it does not exist yet; later changes are made in the admin console.
exec /opt/keycloak/bin/kc.sh start --optimized --import-realm --cache=local \
  --http-enabled=true --http-port="${PORT:-8080}" \
  --proxy-headers=xforwarded --hostname="${KC_HOSTNAME:?set KC_HOSTNAME}" \
  --db-pool-initial-size=1 --db-pool-max-size=10
