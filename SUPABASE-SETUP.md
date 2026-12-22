# Supabase PostgreSQL Setup Guide

## Schema Initialization
Run all SQL statements in `server/schema.sql` inside the Supabase SQL Editor.
This creates the `silk` schema and required tables (`users`, `products`, `categories`, `orders`, `coupons`, `reviews`, `custom_requests`).

## Database URI Connection
In `server/.env`:
```env
DATABASE_URL=postgresql://postgres.ewgesuxmdwmdgrkgquza:[YOUR-PASSWORD]@aws-1-eu-west-1.pooler.supabase.com:5432/postgres
```
*(Port 5432 is required for `node-postgres` session pooler).*
