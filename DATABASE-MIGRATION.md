# Database Migration & Seed Guide

## Running Schema Migration
1. Open Supabase Dashboard -> SQL Editor.
2. Paste the contents of `server/schema.sql` and click **Run**.

## Seeding Initial Data
In terminal:
```bash
npm --prefix server run seed       # Creates default categories and admin account
npm --prefix server run catalogue  # Populates product catalog
```
