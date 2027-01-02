#!/usr/bin/env bash
# Builds the Grimmory add-on, starts it with MariaDB, and opens it in a browser the way the Home
# Assistant sidebar does. Needs Docker and the npm package playwright with its Chromium.
# GRIMMORY_REF overrides the version in build.yaml.
set -euo pipefail

scripts=$(cd "$(dirname "$0")" && pwd)
addon=$(cd "$scripts/../../grimmory" && pwd)
ref=${GRIMMORY_REF:-$(sed -n 's/^ *GRIMMORY_REF: *"\{0,1\}\([^" ]*\).*/\1/p' "$addon/build.yaml")}
[[ -n "$ref" ]] || { echo "No GRIMMORY_REF in build.yaml"; exit 1; }

name=grimmory-test-$$
options=$(mktemp)

cleanup() {
  local code=$?
  if ((code != 0)); then
    echo "--- last lines of the add-on log"
    docker logs --tail 80 "$name" 2>&1 || true
  fi
  docker rm -fv "$name" "$name-db" >/dev/null 2>&1 || true
  docker network rm "$name" >/dev/null 2>&1 || true
  docker image rm "$name" >/dev/null 2>&1 || true
  rm -f "$options"
  exit "$code"
}
trap cleanup EXIT

echo "Building with Grimmory $ref"
docker build --quiet --build-arg "GRIMMORY_REF=$ref" --tag "$name" "$addon"

# The options that Home Assistant would write, with the defaults of config.yaml.
cat >"$options" <<'JSON'
{
  "db_host": "core-mariadb", "db_port": 3306, "db_name": "grimmory", "db_user": "grimmory",
  "db_password": "test", "mounts": [], "books_dir": "/media/grimmory/books",
  "bookdrop_dir": "/share/grimmory/bookdrop", "data_dir": "/data/grimmory"
}
JSON
chmod 644 "$options"

# The add-on runs under its own AppArmor profile in Home Assistant, so do the same where possible.
security=()
if [[ "$(cat /sys/module/apparmor/parameters/enabled 2>/dev/null)" == Y ]] && command -v apparmor_parser >/dev/null; then
  sudo apparmor_parser --replace "$addon/apparmor.txt"
  security=(--security-opt "apparmor=$(sed -n 's/^profile \([^ ]*\).*/\1/p' "$addon/apparmor.txt" | head -n 1)")
  echo "AppArmor: ${security[1]}"
else
  echo "AppArmor is not available here, the profile is not tested"
fi

docker network create "$name" >/dev/null
docker run --detach --name "$name-db" --network "$name" --network-alias core-mariadb \
  --env MARIADB_RANDOM_ROOT_PASSWORD=1 --env MARIADB_DATABASE=grimmory \
  --env MARIADB_USER=grimmory --env MARIADB_PASSWORD=test mariadb:11.4 >/dev/null
for _ in {1..60}; do
  docker exec "$name-db" healthcheck.sh --connect >/dev/null 2>&1 && break
  sleep 1
done

docker create --name "$name" --network "$name" --publish 127.0.0.1::6060 \
  --cap-add SYS_ADMIN --cap-add DAC_READ_SEARCH "${security[@]}" \
  --volume /data "$name" >/dev/null
docker cp --quiet "$options" "$name:/data/options.json"
docker start "$name" >/dev/null
port=$(docker port "$name" 6060/tcp | head -n 1)
url=http://127.0.0.1:${port##*:}

echo "Waiting for Grimmory"
up=""
deadline=$((SECONDS + 240))
while ((SECONDS < deadline)); do
  if curl --silent --fail --max-time 5 "$url/api/v1/healthcheck" >/dev/null; then up=1; break; fi
  [[ "$(docker inspect --format '{{.State.Running}}' "$name")" == true ]] || { echo "The add-on stopped"; exit 1; }
  sleep 2
done
[[ -n "$up" ]] || { echo "Grimmory does not answer on port 6060 after 4 minutes"; exit 1; }

node "$scripts/test_grimmory.mjs" "$url"
