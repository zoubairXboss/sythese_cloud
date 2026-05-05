#!/bin/sh
# Build GATEWAY_URL from GATEWAY_HOST (Render) or use GATEWAY_URL directly (docker-compose)
if [ -z "$GATEWAY_URL" ] && [ -n "$GATEWAY_HOST" ]; then
  export GATEWAY_URL="https://${GATEWAY_HOST}"
fi
if [ -z "$GATEWAY_URL" ]; then
  export GATEWAY_URL="http://api-gateway:3000"
fi
exec /docker-entrypoint.sh "$@"
