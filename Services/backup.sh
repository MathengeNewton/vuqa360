#!/bin/bash

set -e

CONTAINER="sideways_db"
DB_NAME="postgres"   # or your actual DB name
DB_USER="postgres"
BACKUP_FILE="./sideways_db_before_migration_$(date +%Y%m%d_%H%M%S).dump"

echo "Backing up database to $BACKUP_FILE ..."
docker exec -e PGPASSWORD=$DB_USER $CONTAINER pg_dump -U $DB_USER -d $DB_NAME -Fc > "$BACKUP_FILE"

echo "Running Prisma migration ..."
npx prisma migrate dev --name add-invoice-model

echo "Restoring backup into the migrated database ..."
cat "$BACKUP_FILE" | docker exec -i -e PGPASSWORD=$DB_USER $CONTAINER pg_restore -U $DB_USER -d $DB_NAME --clean --if-exists

echo "Deleting backup file ..."
rm -f "$BACKUP_FILE"

echo "Done."