# Customer Website Setup Guide

## Local Development
To run the Next.js customer website locally:
```bash
cd web
npm install
npm run dev
```
The website will be available at `http://localhost:3000`.

## Environment Variables (`web/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
API_URL=http://localhost:5000

NEXT_PUBLIC_SUPABASE_URL=https://ewgesuxmdwmdgrkgquza.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_51RQi-Dy48X9AF3CM3xlRg_Tt4i6bXa
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_51RQi-Dy48X9AF3CM3xlRg_Tt4i6bXa
```
