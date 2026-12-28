# Neuramed — Smart Medicine Management & Donation Ecosystem

**Tagline:** *Take Medicines on Time. Save Medicines from Waste. Save Lives.*  
**Brand Message:** *Neuramed – Managing Medicines, Connecting Humanity.*

## Overview
Neuramed is a full-stack healthcare technology platform combining:
1. **Personal Medicine Management** — Track active prescriptions, stock levels, dosage, and instructions.
2. **Smart Medication Reminders & Expiry Alerts** — Automated schedule generation, adherence tracking, browser push notifications, and 30/15/7-day expiry categorization.
3. **Verified NGO Medicine Donation Ecosystem** — Strict safety-gated donation workflow routing eligible unused medicines exclusively through admin-verified NGOs and licensed pharmacists (no direct person-to-person transfers).

## Project Structure
- `client/` — React 19 + TypeScript + Vite + Tailwind CSS v4 + Framer Motion + Lucide React
- `server/` — Node.js + Express.js REST API + `node-cron` reminder & expiry scheduler + Supabase client
- `supabase/schema.sql` — Complete 10-table PostgreSQL schema with Row Level Security (RLS) policies

## Running Locally

### 1. Start the Backend API (Demo Mode or Supabase)
```bash
cd server
cp .env.example .env
npm run dev
```

### 2. Start the Frontend Client
```bash
cd client
cp .env.example .env
npm run dev
```

## Demo Mode & Role Testing
When Supabase credentials are not configured in `.env`, Neuramed runs in **Demo Mode** with realistic pre-seeded data. On `/auth`, use the **1-Click Demo Role Access** buttons to test:
- **Individual / Donor** (`/dashboard`)
- **Verified NGO** (`/ngo`)
- **Pending NGO** (`/ngo` — showing verification gate)
- **Administrator** (`/admin`)
