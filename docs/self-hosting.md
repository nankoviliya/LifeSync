# Self-hosting LifeSync

This runs LifeSync for your own daily use. It starts again by itself after a reboot.

You need a 64-bit Linux computer with Git, [Docker Engine](https://docs.docker.com/engine/install/) 28 or newer with Docker Compose 2.23.1 or newer, and [permission to use Docker without `sudo`](https://docs.docker.com/engine/install/linux-postinstall/#manage-docker-as-a-non-root-user). Check them with `docker version` and `docker compose version`. With an older Docker Engine, other computers in your network may reach LifeSync. This guide is tested on a Raspberry Pi (ARM64), not yet on Intel or AMD computers.

Copy each block as a whole.

Run only one private installation per computer. A second copy replaces the first, even on another port.

> **Do not put LifeSync on the internet.** Anyone who reaches the page can register.

> **Three things can lose your data:**
> - `docker compose down -v` deletes the database. To stop LifeSync, use `docker compose down` without `-v`. To start it again, use `docker compose up -d --wait`.
> - `git clean -fdx` deletes `.env` and `secrets/`. See [If `secrets/` is lost](#if-secrets-is-lost).
> - The database password is set at the first start. Changing the files in `secrets/` later locks LifeSync out of its database.

## Install

```bash
git clone https://github.com/nankoviliya/LifeSync.git ~/lifesync &&
  cd ~/lifesync &&
  echo 'COMPOSE_FILE=compose.yaml:compose.production.yaml' >> .env &&
  hosting/create-secrets.sh &&
  docker compose up -d --build --wait
```

The first start takes several minutes. It worked if the last lines say `Healthy`. If not, run `docker compose ps` and `docker compose logs`.

Run all later commands in `~/lifesync`. In a new terminal, type `cd ~/lifesync` first.

### If the first start was interrupted

If the power fails or you stop the very first start, the database can stay half-created, and LifeSync never becomes `Healthy`. Delete the half-created database and start again.

> **Do this only if nobody has ever registered in this installation.** It deletes the database. If LifeSync has worked before, your data is in there: do not run this block.

```bash
docker compose down &&
  docker volume rm lifesync-production_postgres-data &&
  docker compose up -d --build --wait
```

## Open it

On that computer, open `http://127.0.0.1:8090` in Chromium or Firefox and register. Only that computer can open it. Use `127.0.0.1`, not `localhost`: browsers share sign-ins between all `localhost` ports, so a development copy there would sign you out.

To use it from another computer, run `ssh -L 8090:localhost:8090 -L 8091:localhost:8091 USER@SERVER` there and open the same address. It works while that SSH connection is open. Phones are not supported yet, because browsers keep you signed in only over HTTPS, `127.0.0.1` or `localhost`.

To use another port, add a line such as `LIFESYNC_PORT=8095` to `.env` and run `docker compose up -d --wait`.

## Back up

```bash
mkdir -p -m 700 ~/lifesync-backups
(
  umask 077
  file=~/lifesync-backups/$(date +%Y-%m-%d-%H%M%S)-$(git rev-parse --short HEAD).dump
  docker compose exec -T database pg_dump -U lifesync -Fc lifesync < /dev/null > "$file.partial" &&
    mv "$file.partial" "$file" &&
    echo "Backup saved: $file" ||
    echo "BACKUP FAILED. Do not use $file.partial" >&2
)
```

The backup is good only if you see `Backup saved`. The file name holds the date and the code version. The file holds your personal data, so only your user can read it. Keep a copy on another device too, because disks fail, and encrypt that copy. You do not need to back up `secrets/`.

## Restore a backup

First try the backup in a second, separate copy. Your real data is not touched. If you still have a copy from an earlier test, remove it first with the two commands below. Put the name of your backup in the first line:

```bash
backup=~/lifesync-backups/YOUR-FILE.dump
ls "$backup" &&
  docker compose -p lifesync-restore up -d --wait database &&
  docker compose -p lifesync-restore exec -T database pg_restore -U lifesync -d lifesync --exit-on-error --single-transaction < "$backup" &&
  LIFESYNC_PORT=8091 docker compose -p lifesync-restore up -d --build --wait &&
  echo "Restored: http://localhost:8091"
```

Only if you see `Restored`, open `http://localhost:8091` in a private browser window, sign in with your usual password and check your balance and transactions. Then remove the copy:

```bash
docker compose -p lifesync-restore down
docker volume rm lifesync-restore_postgres-data
```

To put the backup into your real installation, use this block. On a new computer, do [Install](#install) and copy the backup file there first.

```bash
backup=~/lifesync-backups/YOUR-FILE.dump
ls "$backup" &&
  docker compose up -d --wait database &&
  docker compose exec -T database psql -U postgres -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS lifesync_new WITH (FORCE)" -c "CREATE DATABASE lifesync_new OWNER lifesync" < /dev/null &&
  docker compose exec -T database pg_restore -U lifesync -d lifesync_new --exit-on-error --single-transaction < "$backup" &&
  docker compose exec -T database psql -U lifesync -d lifesync_new -v ON_ERROR_STOP=1 -c 'DELETE FROM "RefreshTokens"' < /dev/null &&
  docker compose stop react-frontend api &&
  docker compose exec -T database psql -U postgres -v ON_ERROR_STOP=1 --single-transaction -c "ALTER DATABASE lifesync RENAME TO lifesync_$(date +%Y%m%d%H%M%S)" -c "ALTER DATABASE lifesync_new RENAME TO lifesync" < /dev/null &&
  echo "Backup restored"
```

If you see `Backup restored`, start LifeSync with `docker compose up -d --build --wait`. Everything entered after the backup is gone from the site. Everyone must sign in again, so that a session you signed out earlier does not come back. The replaced database stays inside PostgreSQL under a name with the date.

If you do not see `Backup restored`, your current data is still in place. Fix the problem and run the block again, or run `docker compose up -d --wait` to keep using your current data.

## Update

[Back up](#back-up) first. Then:

```bash
git switch main &&
  git pull --ff-only &&
  docker compose pull --ignore-buildable &&
  docker compose build --pull &&
  docker compose up -d --wait
```

If the update fails, run this block again or go back. Do not make a new backup: it would carry the wrong code version.

Every update leaves the old images on the disk. When the new version works, you can delete them with `docker image prune`. It asks first, and removes only images without a name that no container uses, from all Docker projects on this computer. [Going back](#go-back-after-an-update) still works, because it builds the old version again.

## Go back after an update

Use the backup you made before the update.

1. Put it into your real installation as shown in [Restore a backup](#restore-a-backup), but do not start LifeSync yet.
2. Go back to the code version at the end of the backup's file name, and start:

   ```bash
   git checkout VERSION && docker compose up -d --build --wait
   ```

## If `secrets/` is lost

Your data is still there. Create new secrets and give the database its new password:

```bash
cd ~/lifesync &&
  { grep -qs '^COMPOSE_FILE=' .env || echo 'COMPOSE_FILE=compose.yaml:compose.production.yaml' >> .env; } &&
  hosting/create-secrets.sh &&
  docker compose up -d --wait --force-recreate database &&
  docker compose exec -T database sh -c 'psql -U lifesync -d lifesync -v ON_ERROR_STOP=1 -v password="$(cat /run/secrets/postgres_password)"' <<< "ALTER ROLE lifesync PASSWORD :'password'" &&
  docker compose up -d --wait --force-recreate
```
