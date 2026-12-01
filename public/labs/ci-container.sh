#!/bin/sh
set -eu

tag=${FSDA_IMAGE_TAG:-fsda-courses:ci}
docker build --tag "$tag" .
container=$(docker run --detach --publish 127.0.0.1::3000 "$tag")
trap 'docker rm --force "$container" >/dev/null' EXIT
port=$(docker port "$container" 3000/tcp)

for attempt in $(seq 1 30); do
  if curl --fail --silent --max-time 2 "http://$port/ready" >/dev/null; then
    curl --fail --silent --show-error --max-time 2 "http://$port/live" >/dev/null
    printf 'Container ready at http://%s\n' "$port"
    exit 0
  fi
  sleep 1
done

docker logs "$container"
printf 'Container did not become ready\n' >&2
exit 1
