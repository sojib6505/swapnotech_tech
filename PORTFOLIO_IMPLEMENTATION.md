# Swapno Tech — Dynamic Portfolio System Implementation

## 1. Project Overview and Objectives
Transform the existing static/demo Portfolio Section of the Swapno Tech website into a premium, database-driven **Dynamic Portfolio Management System** featuring:
- **Public Portfolio Showcase (`/portfolio`)**: Premium agency-grade UI/UX inspired by Clay, Xenishio, and Softvence, powered by MongoDB and dynamic categories.
- **Unique Dynamic Case Studies (`/portfolio/:slug`)**: Category-aware and `projectType`-aware Details Pages that render tailored visual storytelling and dynamic content sections.
- **Admin Panel (`/admin/*`)**: Secure JWT-authenticated dashboard with Portfolio CRUD, Category Management, Flexible Content Builder, Cloudinary image uploads, Publish/Draft workflow, and protected Draft Preview.
- **Strict Constraints**: Tailwind CSS only for all new/updated UI, preserve all unrelated website sections, no GitHub push.

---

## 2. Existing Architecture Discovered During Inspection
- **Frontend Framework**: React `18.3.1` with Vite `6.0.3` (`type: "module"`).
- **Routing**: `react-router-dom` `6.28.0` in `src/App.jsx`.
- **Styling**: Tailwind CSS `3.4.16` (`tailwind.config.cjs`) with custom `brand` color tokens (`dark`, `charcoal`, `surface`, `gray`, `lightgray`, `border`, `orange`, `orange-hover`) and `Inter` font.
- **Animations & Icons**: `framer-motion` `11.15.0`, `gsap` `3.15.0`, `lucide-react` `0.468.0`.
- **Backend & Database**: None existed in `e:\Swapnotech` prior to this implementation. `.env` only contained `VITE_WEB3FORMS_KEY`.
- **Original Portfolio**: Static demo data in `src/data/portfolioData.js`, rendered in `src/pages/PortfolioPage.jsx` (with modal-based case study) and `src/components/ui/PortfolioPreview.jsx` on `HomePage.jsx`.

---

## 3. Current Project Structure (Relevant)
- `src/App.jsx` — Main router
- `src/pages/PortfolioPage.jsx` — Public portfolio listing
- `src/pages/PortfolioDetailsPage.jsx` — (To be created) Dynamic case study page
- `src/pages/admin/*` — (To be created) Admin login, dashboard, project editor, category manager, preview
- `src/services/api.js` — (To be created) Frontend API client
- `server/` — (To be created) Node.js + Express + MongoDB + Mongoose + Cloudinary backend

---

## 4. Database Models and Schemas (`server/models/`)
- **Category (`Category.js`)**: `name`, `slug` (unique), `description`, `order`, timestamps.
- **Portfolio (`Portfolio.js`)**: `title`, `slug` (unique), `category` (ObjectId ref `Category`), `projectType`, `coverImage` (`{ url, publicId }`), `shortDescription`, `overview`, `client`, `year`, `technologies` (`[String]`), `tags` (`[String]`), `sections` (`[{ id, type, title, subtitle, order, data }]`), `liveUrl`, `ctaLabel`, `ctaUrl`, `status` (`draft` | `published`), `featured`, `seo` (`{ metaTitle, metaDescription, ogImage }`), timestamps.
- **User (`User.js`)**: `name`, `email` (unique), `passwordHash`, `role` (`admin`), timestamps.

---

## 5. API Endpoints (`server/routes/`)
- **Auth**: `POST /api/auth/login`, `GET /api/auth/me`
- **Public**:
  - `GET /api/categories`
  - `GET /api/portfolio` (published only, filterable by `category`, `search`, `featured`, paginated)
  - `GET /api/portfolio/:slug` (published only)
- **Admin (JWT Protected)**:
  - `GET /api/admin/portfolio/stats`
  - `GET /api/admin/portfolio`, `GET /api/admin/portfolio/:id`
  - `POST /api/admin/portfolio`, `PUT /api/admin/portfolio/:id`, `PATCH /api/admin/portfolio/:id/status`, `DELETE /api/admin/portfolio/:id`
  - `POST /api/admin/categories`, `PUT /api/admin/categories/:id`, `DELETE /api/admin/categories/:id`
  - `POST /api/admin/upload` (Cloudinary upload)

---

## 6. Implementation Status
- [x] Phase 1: Repository Inspection
- [x] Phase 2: Implementation Planning & Documentation Initialization
- [x] Phase 3: Backend & Database (`server/`)
- [x] Phase 4: Public Portfolio & Dynamic Details Pages
- [x] Phase 5: Admin Panel & Flexible Content Builder
- [x] Phase 6: Integration & Production Build

## 7. Files Created & Modified
- **Backend (`server/`)**: `package.json`, `index.js`, `seed.js`, `.env.example`, `models/Category.js`, `models/Portfolio.js`, `models/User.js`, `middleware/auth.js`, `config/cloudinary.js`, `routes/auth.js`, `routes/public.js`, `routes/admin.js`
- **Frontend (`src/`)**: `services/api.js`, `pages/PortfolioPage.jsx`, `pages/PortfolioDetailsPage.jsx`, `components/portfolio/PortfolioCaseStudyView.jsx`, `pages/admin/AdminLoginPage.jsx`, `pages/admin/AdminDashboardPage.jsx`, `pages/admin/AdminProjectEditorPage.jsx`, `pages/admin/AdminCategoriesPage.jsx`, `pages/admin/AdminPreviewPage.jsx`, `App.jsx`
- **Config**: `vite.config.js` (added `/api` proxy to `http://localhost:5000`)

## 8. Commands to Run & Test
1. Configure `server/.env` (already present with `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_*`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PORT`, `CORS_ORIGIN`).
2. Ensure your current IP address is whitelisted in MongoDB Atlas Network Access (or use `0.0.0.0/0` for dev).
3. Seed initial admin, categories, and sample projects: `npm --prefix server run seed`
4. Start backend: `npm --prefix server run dev`
5. Start frontend: `npm run dev`
6. Build production frontend: `npm run build`

## 9. Phase 2 Verification & Current Blockers
- **Environment Configuration**: Verified all required keys exist in `server/.env` without exposing secrets.
- **DNS SRV Fix**: Added `dns.setServers(['8.8.8.8', '1.1.1.1'])` for `mongodb+srv://` in `server/index.js` and `server/seed.js` to resolve `querySrv ECONNREFUSED` on Windows.
- **MongoDB Connection**: **Blocked** by MongoDB Atlas IP Whitelist. TCP port 27017 is reachable, but all 3 Atlas shards (`ac-v3d95pe-shard-00-00..02.vuwts81.mongodb.net:27017`) abort the TLS handshake with `SSL alert number 80` (`tlsv1 alert internal error`), which is Atlas's standard rejection when the client's current IP is not in Network Access. No code or `.env` changes are required.
- **Cloudinary Upload Fix**: Fixed ESM `dotenv` load-order bug in `server/index.js` (`import 'dotenv/config'` at top) and `server/config/cloudinary.js` (`ensureCloudinaryConfigured()` called before upload/delete so `cloudinary.config()` always receives env vars). Testing `uploadBufferToCloudinary` returned `403` from Cloudinary (`Server returned unexpected status code - 403`), indicating `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, or `CLOUDINARY_API_SECRET` in `server/.env` are invalid or unauthorized in the Cloudinary dashboard.
- **ProjectCard Ref Fix**: Wrapped `ProjectCard` in `React.forwardRef` in `src/pages/PortfolioPage.jsx` and forwarded `ref` to `<motion.article ref={ref}>` so `AnimatePresence mode="popLayout"` no longer triggers `Function components cannot be given refs`.
- **API / Cloudinary / Admin UI / E2E Tests**: Pending MongoDB Atlas IP whitelist access so the backend can connect and start.
- **Frontend Production Build**: Passed (`npm run build`, exit code 0).

---

## 7. Environment Variables & Setup (No Secrets)
- `PORT` (default `5000`)
- `MONGODB_URI` (MongoDB connection string)
- `JWT_SECRET` (JWT signing secret)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` (for initial seed)
- `VITE_API_URL` (Frontend API base URL, default `/api` with Vite proxy)
