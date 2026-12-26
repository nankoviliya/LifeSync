#!/bin/sh
set -eu

# Feed both password prompts through stdin so psql hashes the password before sending it.
cat /run/secrets/DB_PASSWD /run/secrets/DB_PASSWD |
    psql -X -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
        -c 'CREATE ROLE lifesync LOGIN' \
        -c '\password lifesync' \
        -c 'ALTER DATABASE lifesync OWNER TO lifesync'
