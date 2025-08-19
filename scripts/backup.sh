#!/bin/bash
# Automatic database backup script for Farmanesia EVO

set -e

# Configuration (from environment variables or defaults)
: ${PGHOST:="postgres"}
: ${PGUSER:="postgres"}
: ${PGPASSWORD:=""}
: ${PGDATABASE:="farmanesia_db"}
: ${BACKUP_DIR:="/backup"}
: ${BACKUP_KEEP_DAYS:=7}
: ${BACKUP_PREFIX:="farmanesia-db"}

# Create backup directory if it doesn't exist
mkdir -p ${BACKUP_DIR}

# Log file
LOG_FILE="${BACKUP_DIR}/backup.log"

# Function to log messages
log() {
  echo "$(date +'%Y-%m-%d %H:%M:%S') - $1" | tee -a ${LOG_FILE}
}

# Start backup process
log "Starting database backup process"

# Set timestamp for the backup file
TIMESTAMP=$(date +'%Y%m%d_%H%M%S')
BACKUP_FILE="${BACKUP_DIR}/${BACKUP_PREFIX}_${TIMESTAMP}.sql.gz"

# Perform the backup
log "Creating backup: ${BACKUP_FILE}"
if pg_dump -h ${PGHOST} -U ${PGUSER} ${PGDATABASE} | gzip > ${BACKUP_FILE}; then
  log "Backup completed successfully"
  # Get file size
  FILESIZE=$(du -h ${BACKUP_FILE} | cut -f1)
  log "Backup size: ${FILESIZE}"
else
  log "ERROR: Database backup failed!"
  exit 1
fi

# Create a symlink to the latest backup
ln -sf ${BACKUP_FILE} ${BACKUP_DIR}/latest-backup.sql.gz
log "Created symlink to latest backup"

# Cleanup old backups
log "Cleaning up old backups (keeping ${BACKUP_KEEP_DAYS} days)"
find ${BACKUP_DIR} -type f -name "${BACKUP_PREFIX}_*.sql.gz" -mtime +${BACKUP_KEEP_DAYS} -delete
DELETED=$?
if [ $DELETED -eq 0 ]; then
  log "Old backups cleaned up successfully"
else
  log "No old backups to clean up or cleanup failed"
fi

# Perform integrity check on the backup
log "Performing integrity check on the backup"
if gzip -t ${BACKUP_FILE}; then
  log "Integrity check passed"
else
  log "ERROR: Backup integrity check failed!"
  exit 1
fi

# Collect backup statistics
TOTAL_BACKUPS=$(find ${BACKUP_DIR} -type f -name "${BACKUP_PREFIX}_*.sql.gz" | wc -l)
TOTAL_SIZE=$(du -sh ${BACKUP_DIR} | cut -f1)

log "Backup statistics:"
log "- Total backups: ${TOTAL_BACKUPS}"
log "- Total size used: ${TOTAL_SIZE}"
log "- Oldest backup: $(find ${BACKUP_DIR} -type f -name "${BACKUP_PREFIX}_*.sql.gz" | sort | head -1)"
log "- Newest backup: ${BACKUP_FILE}"

log "Backup process completed successfully"
exit 0
