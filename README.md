# Foodiesfree

React + Supabase web app for free/cheap food discovery and trust-based community feedback.

## Features
- Email auth (sign in/sign up)
- Free Food and Cheap Food feeds
- State -> District -> City filters
- Map integration with OpenStreetMap (Leaflet)
- Post details with comments and thumbs up/down
- New post requires sign-in (submitted as pending)
- Admin panel to approve/reject posts

## Run locally
1. Install packages:
   npm install
2. Copy env template and fill values:
   copy .env.example .env
3. Start app:
   npm run dev

## Supabase setup
1. Create a Supabase project.
2. Open SQL editor and run `supabase/schema.sql`.
3. In `profiles` table, set one user's `role` = `admin` manually.
4. Put your project URL and anon key in `.env`.
