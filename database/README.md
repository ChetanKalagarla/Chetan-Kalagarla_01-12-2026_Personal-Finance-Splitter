# SplitMate AI - Database

## Overview

SplitMate AI uses Supabase PostgreSQL for authentication,
expense management, group management and financial settlements.

## Backup Files

- schema.sql: Database tables, functions, constraints and permissions.
- auth_triggers.sql: Automatic profile creation trigger.
- seed.sql: Nine default expense categories.

## Database Components

- 8 database tables
- 8 SQL functions
- Row Level Security enabled on all 8 tables
- Automatic user profile creation
- Equal expense splitting
- Group balance calculation
- Debt simplification
- Settlement recording and confirmation

## Restoration

Use a fresh Supabase test project.

Review schema.sql for compatibility before restoring.

Restore the files in this order:

1. schema.sql
2. auth_triggers.sql
3. seed.sql

Use PostgreSQL tools with ON_ERROR_STOP enabled.
Do not execute these files against the existing live database.

## Security

Database credentials and API keys must never be committed.
The backend service key must remain server-side.
Personal financial records are not included in this backup.

## Compatibility

Database server: PostgreSQL 17.12
Export client: PostgreSQL 19.0

Export and preliminary verification: Passed.
Exact authentication trigger comparison: Pending.
Fresh database restoration test: Pending.

This is a schema and reference-data backup,
not a complete backup of user accounts or transactions.
