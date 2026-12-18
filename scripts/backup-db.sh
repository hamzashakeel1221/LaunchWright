#!/usr/bin/env bash
# Daily MySQL backup: mysqldump -> gzip -> AES-256 encryption (gpg), keeping the last N days.
#
# Usage:   DATABASE_URL=... BACKUP_PASSPHRASE=... bash scripts/backup-db.sh [output-dir]
# Restore: gpg --decrypt backup.sql.gz.gpg | gunzip | mysql -h HOST -P PORT -u USER -p --ssl-ca=/etc/ssl/certs/ca-certificates.crt DBNAME
# Set DB_SSL_CA to use a specific CA file for TLS.
#
# Runs every night from .github/workflows/db-backup.yml. On your own server you can use cron instead:
#   15 3 * * * cd /path/to/site && set -a && . ./.env && set +a && bash scripts/backup-db.sh /var/backups/webdoorstep
set -euo pipefail

OUT_DIR="${1:-./backups}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"

: "${DATABASE_URL:?Set DATABASE_URL}"
: "${BACKUP_PASSPHRASE:?Set BACKUP_PASSPHRASE (backups are always encrypted)}"
command -v mysqldump >/dev/null || { echo "mysqldump is not installed" >&2; exit 1; }
command -v gpg >/dev/null || { echo "gpg is not installed" >&2; exit 1; }

# Split mysql://user:pass@host:port/db?params into parts (values may be URL-encoded).
eval "$(node -e '
  const raw = process.env.DATABASE_URL.trim().replace(/^DATABASE_URL\s*=\s*/i, "").replace(/^["'"'"'`]+|["'"'"'`]+$/g, "");
  const u = new URL(raw);
  const q = (s) => "'"'"'" + String(s).replace(/'"'"'/g, "'"'"'\\'"'"''"'"'") + "'"'"'";
  let db = decodeURIComponent(u.pathname.slice(1));
  if ((u.hostname === "tidbcloud.com" || u.hostname.endsWith(".tidbcloud.com")) && (!db || ["sys","mysql","information_schema","performance_schema"].includes(db.toLowerCase()))) db = "test";
  const isTidb = u.hostname === "tidbcloud.com" || u.hostname.endsWith(".tidbcloud.com");
  const tls = isTidb || /ssl/i.test(u.search);
  console.log(`DB_HOST=${q(u.hostname)} DB_PORT=${q(u.port || 3306)} DB_USER=${q(decodeURIComponent(u.username))} DB_PASS=${q(decodeURIComponent(u.password))} DB_NAME=${q(db)} DB_TLS=${tls ? 1 : 0} DB_TIDB=${isTidb ? 1 : 0}`);
')"

mkdir -p "$OUT_DIR"
STAMP="$(date -u +%Y-%m-%dT%H%M%SZ)"
FILE="$OUT_DIR/${DB_NAME}-${STAMP}.sql.gz.gpg"

# Password goes through a temporary option file, never the command line (visible in `ps`).
CNF="$(mktemp)"
trap 'rm -f "$CNF"' EXIT
chmod 600 "$CNF"
{
  echo "[client]"
  echo "host=$DB_HOST"
  echo "port=$DB_PORT"
  echo "user=$DB_USER"
  echo "password=\"$DB_PASS\""
  if [ "$DB_TLS" = 1 ]; then
    echo "ssl-mode=VERIFY_IDENTITY"
    # VERIFY_IDENTITY needs a CA file; use the system's trusted roots (TiDB Cloud uses a public CA).
    for ca in "${DB_SSL_CA:-}" /etc/ssl/certs/ca-certificates.crt /etc/pki/tls/certs/ca-bundle.crt /etc/ssl/cert.pem; do
      if [ -n "$ca" ] && [ -f "$ca" ]; then
        echo "ssl-ca=$ca"
        break
      fi
    done
  fi
} > "$CNF"

echo "Backing up database '$DB_NAME' on $DB_HOST:$DB_PORT ..."
# TiDB Cloud doesn't support the savepoints mysqldump's --single-transaction relies on, so there we
# skip table locks instead (TiDB ignores LOCK TABLES anyway). Plain MySQL keeps a consistent snapshot.
if [ "$DB_TIDB" = 1 ]; then
  CONSISTENCY=(--skip-lock-tables)
else
  CONSISTENCY=(--single-transaction)
fi

mysqldump --defaults-extra-file="$CNF" \
  "${CONSISTENCY[@]}" --quick --routines --triggers --hex-blob \
  --no-tablespaces --set-gtid-purged=OFF --column-statistics=0 \
  "$DB_NAME" \
  | gzip -9 \
  | gpg --batch --yes --symmetric --cipher-algo AES256 --pinentry-mode loopback \
        --passphrase-fd 3 -o "$FILE" 3<<<"$BACKUP_PASSPHRASE"

SIZE="$(du -h "$FILE" | cut -f1)"
echo "Saved $FILE ($SIZE)"

# Remove local backups older than KEEP_DAYS.
find "$OUT_DIR" -name '*.sql.gz.gpg' -type f -mtime +"$KEEP_DAYS" -print -delete || true
