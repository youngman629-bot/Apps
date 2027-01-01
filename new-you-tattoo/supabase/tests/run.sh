#!/usr/bin/env bash
# Runs migrations + security tests on a throwaway local Postgres. Needs postgres 15+ binaries.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | tail -1); export PATH="${BIN:-}:$PATH"
D=$(mktemp -d); as() { if [ "$(id -u)" = 0 ]; then chown -R postgres "$D"; su postgres -c "PATH=$PATH; $1"; else bash -c "$1"; fi; }
trap 'as "pg_ctl -D $D/db -m immediate stop" >/dev/null 2>&1; rm -rf "$D"' EXIT
mkdir "$D/sql"; cp tests/*.sql migrations/*.sql "$D/sql/"
as "initdb -D $D/db -A trust >/dev/null && pg_ctl -D $D/db -w -o \"-k $D -c listen_addresses=''\" -l $D/log start >/dev/null"
as "psql -X -q -v ON_ERROR_STOP=1 -h $D -f $D/sql/stub_auth.sql"
for m in migrations/*.sql; do as "psql -X -q -v ON_ERROR_STOP=1 -h $D -f $D/sql/$(basename "$m")"; done
as "psql -X -q -t -A -F ' ' -h $D -f $D/sql/rls_test.sql" | grep -v '^$'
