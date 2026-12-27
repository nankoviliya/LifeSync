#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")/.."

if [ -e secrets ] || [ -L secrets ]; then
    echo "secrets/ already exists. Nothing was changed."
    exit 0
fi

random_hex() {
    value=$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')
    if [ "${#value}" -ne 64 ]; then
        echo "Could not create a random value. No secrets were created." >&2
        exit 1
    fi
    printf '%s' "$value"
}

new=$(mktemp -d ./secrets.XXXXXX)
trap 'rm -rf "$new"' EXIT
trap 'exit 1' HUP INT TERM

password=$(random_hex)
signing_key=$(random_hex)
printf '%s' "$password" > "$new/postgres_password"
printf '%s' "Host=database;Database=lifesync;Username=lifesync;Password=$password" > "$new/ConnectionStrings__LifeSync"
printf '%s' "$signing_key" > "$new/Jwt__SigningKey"
chmod 444 "$new"/*

# -T refuses to move into a secrets folder that appeared in the meantime.
mv -T "$new" secrets
echo "Created secrets/."
