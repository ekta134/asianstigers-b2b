# AsiansTigers — B2B Catalog & Purchase Order Platform

## Structure
- `asianstigers-b2b/backend`: Node.js + Express + MongoDB REST API, JWT Auth, Cloudinary upload, PDF/DOCX/XLSX PO generator, Nodemailer alerts.
- `asianstigers-b2b/frontend`: React + Vite + Tailwind CSS storefront (`/store/:sellerSlug`) and Seller Admin Panel (`/admin`).

## Quick Setup
1. Backend:
   - `cd asianstigers-b2b/backend`
   - Copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, and optional Cloudinary/SMTP keys.
   - `npm install`
   - `npm run seed` (creates `admin@asianstigers.com` / `Admin@123`)
   - `npm run dev`
2. Frontend:
   - `cd asianstigers-b2b/frontend`
   - Copy `.env.example` to `.env` and set `VITE_API_URL` (e.g., `http://localhost:5000/api` or your hosted backend `/api`).
   - `npm install`
   - `npm run build` (generates `dist/` folder for Netlify deployment)
