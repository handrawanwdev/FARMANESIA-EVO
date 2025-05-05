#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
  -- Create schemas for microservices
  CREATE SCHEMA IF NOT EXISTS public;
  CREATE SCHEMA IF NOT EXISTS finance;
  CREATE SCHEMA IF NOT EXISTS inventory;
  CREATE SCHEMA IF NOT EXISTS purchasing;
  CREATE SCHEMA IF NOT EXISTS dashboard;
  CREATE SCHEMA IF NOT EXISTS pos;
  CREATE SCHEMA IF NOT EXISTS customers;
  CREATE SCHEMA IF NOT EXISTS schedules;
  CREATE SCHEMA IF NOT EXISTS notifications;
  CREATE SCHEMA IF NOT EXISTS settings;
  
  -- Grant privileges
  GRANT ALL ON SCHEMA public TO $POSTGRES_USER;
  GRANT ALL ON SCHEMA finance TO $POSTGRES_USER;
  GRANT ALL ON SCHEMA inventory TO $POSTGRES_USER;
  GRANT ALL ON SCHEMA purchasing TO $POSTGRES_USER;
  GRANT ALL ON SCHEMA dashboard TO $POSTGRES_USER;
  GRANT ALL ON SCHEMA pos TO $POSTGRES_USER;
  GRANT ALL ON SCHEMA customers TO $POSTGRES_USER;
  GRANT ALL ON SCHEMA schedules TO $POSTGRES_USER;
  GRANT ALL ON SCHEMA notifications TO $POSTGRES_USER;
  GRANT ALL ON SCHEMA settings TO $POSTGRES_USER;
  
  -- Create test user for development (if needed)
  DO \$\$
  BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'beever') THEN
      CREATE ROLE beever WITH LOGIN PASSWORD 'beever123' SUPERUSER;
    END IF;
  END
  \$\$;
  
  GRANT ALL PRIVILEGES ON DATABASE $POSTGRES_DB TO beever;
  GRANT ALL ON SCHEMA public TO beever;
  GRANT ALL ON SCHEMA finance TO beever;
  GRANT ALL ON SCHEMA inventory TO beever;
  GRANT ALL ON SCHEMA purchasing TO beever;
  GRANT ALL ON SCHEMA dashboard TO beever;
  GRANT ALL ON SCHEMA pos TO beever;
  GRANT ALL ON SCHEMA customers TO beever;
  GRANT ALL ON SCHEMA schedules TO beever;
  GRANT ALL ON SCHEMA notifications TO beever;
  GRANT ALL ON SCHEMA settings TO beever;
EOSQL
