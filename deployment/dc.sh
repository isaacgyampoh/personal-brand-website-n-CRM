# shellcheck shell=bash
# Sourced by Esther's deployment scripts. Runs Docker Compose for the Esther stack:
#  * through the restricted root wrapper `sudo estherctl` once it is installed (esther-deploy then
#    needs no docker-group membership), or
#  * directly with `docker compose` (only while esther-deploy is still in the docker group).
# estherctl always resolves the compose file, checks it against Esther's policy and adds `--profile tools`.
use_estherctl () { sudo -n -l /usr/local/sbin/estherctl >/dev/null 2>&1; }
dc () {
  if use_estherctl; then sudo -n /usr/local/sbin/estherctl ${RELEASE:+--release "$RELEASE"} "$@"
  else docker compose --profile tools "$@"; fi
}
# Does the stack's named volume exist (first-deploy safety check)?
dc_volume_exists () {
  if use_estherctl; then sudo -n /usr/local/sbin/estherctl volume-exists "$1"
  else docker volume inspect "${STACK_NAME:-brand-platform}_$1" >/dev/null 2>&1; fi
}
