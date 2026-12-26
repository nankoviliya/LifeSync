#!/bin/sh
set -euC
umask 077

# The non-root app user in the ASP.NET runtime image.
api_uid=1654
db_uid=$(id -u postgres)

fail() {
    echo "Incomplete or inconsistent installation. Restore the matching secret volumes before starting LifeSync." >&2
    exit 1
}

check_secret() {
    [ -f "$1" ] && [ ! -L "$1" ] &&
        [ "$(stat -c %u:%a "$1")" = "$2:400" ] &&
        [ "$(wc -c < "$1")" -eq 129 ] &&
        grep -Eq '^[0-9a-f]{128}$' "$1" || fail
}

exec 9</api
flock 9

api_files=$(ls -A /api) || fail
db_files=$(ls -A /database) || fail
if [ -z "$api_files" ] && [ -z "$db_files" ]; then
    data_files=$(ls -A "$PGDATA") || fail
    [ -z "$data_files" ] || fail
    chmod 700 /api /database
    openssl rand -hex 64 > /database/POSTGRES_PASSWORD
    openssl rand -hex 64 > /database/DB_PASSWD
    openssl rand -hex 64 > /api/JWT_SECRET_KEY
    cat /database/DB_PASSWD > /api/DB_PASSWD
    chmod 400 /api/* /database/*
    chown "$api_uid" /api /api/*
    chown "$db_uid" /database /database/*
fi

[ "$(stat -c %u:%a /api)" = "$api_uid:700" ] || fail
[ "$(stat -c %u:%a /database)" = "$db_uid:700" ] || fail
check_secret /api/JWT_SECRET_KEY "$api_uid"
check_secret /api/DB_PASSWD "$api_uid"
check_secret /database/POSTGRES_PASSWORD "$db_uid"
check_secret /database/DB_PASSWD "$db_uid"
cmp -s /api/DB_PASSWD /database/DB_PASSWD || fail
