# HyProcure – India's Hydrogen Sourcing Platform

## Project Overview
- **Name**: HyProcure
- **Goal**: B2B sourcing and lead-generation platform for India's hydrogen economy
- **Type**: Hybrid marketplace + lead-gen platform (NOT a checkout store)
- **Tech Stack**: Hono + TypeScript + Tailwind CSS (CDN) + Cloudflare Pages + D1 SQLite
- **Color Scheme**: Blue (`#004AAD`) / Orange (`#FF6B00`) / White

---

## 🌐 Live URLs
| Environment | URL |
|-------------|-----|
| **Development** | `http://localhost:3000` |
| **Admin Login** | `/admin/login` (admin / admin123) |
| **Admin Dashboard** | `/admin` |

---

## ✅ Completed Features

### Frontend
- [x] **Home Page** – Hero, value props, 8-category grid, featured products carousel, Why HyProcure, CTA
- [x] **Product Listing Page** – Grid layout, sidebar filters by category/subcategory, search bar, results count
- [x] **Product Detail Page** – Image gallery, tabbed specs/description/downloads, inquiry form, related products
- [x] **Services Page** – Category-grouped services with capabilities lists, inline inquiry modal
- [x] **About Page** – Mission, stats, platform roadmap (Phase 1–4)
- [x] **Contact Page** – Full general inquiry form, company info, supplier partnership CTA
- [x] **Admin Login** – Session-based JWT authentication
- [x] **Admin Dashboard** – Stats overview, full CRUD for Products / Categories / Services / Inquiries

### Backend API
- [x] `GET /api/products` – List with filters (category, subcategory, search, featured)
- [x] `GET /api/products/:slug` – Single product detail
- [x] `GET /api/categories` – All categories with product counts
- [x] `GET /api/services` – All services
- [x] `POST /api/inquiries` – Submit inquiry (with email notification support)
- [x] `POST /api/admin/login` – Admin authentication
- [x] `GET/POST/PUT/DELETE /api/admin/products` – Product management
- [x] `GET/POST/PUT/DELETE /api/admin/categories` – Category management
- [x] `GET/PUT/DELETE /api/admin/inquiries` – Inquiry management
- [x] `GET/POST/PUT/DELETE /api/admin/services` – Service management
- [x] `GET /api/admin/stats` – Dashboard statistics

### Database
- [x] D1 SQLite with full migrations
- [x] 10 seeded products across 8 categories
- [x] 4 services across 4 service categories
- [x] 8 parent categories + 11 subcategories

---

## 📋 Functional URI Summary

| Path | Description |
|------|-------------|
| `GET /` | Home page |
| `GET /products` | All products listing |
| `GET /products?category=<slug>` | Filter by category |
| `GET /products?search=<term>` | Search products |
| `GET /products/:slug` | Product detail |
| `GET /services` | Services listing |
| `GET /services/:slug` | Service detail |
| `GET /about` | About page |
| `GET /contact` | Contact page |
| `GET /admin` | Admin dashboard (auth required) |
| `GET /admin/login` | Admin login |
| `POST /api/inquiries` | Submit inquiry |
| `GET /api/products` | Products API |
| `GET /api/categories` | Categories API |

---

## 🗃️ Data Architecture

### Storage: Cloudflare D1 (SQLite)

| Table | Description |
|-------|-------------|
| `products` | Products with JSON specs, image URLs, PDF URL |
| `categories` | Hierarchical (parent/child) categories |
| `services` | Services with JSON capabilities array |
| `inquiries` | All inquiry submissions (product/service/general) |
| `admin_users` | Admin credentials |
| `admin_sessions` | Session tokens (24h expiry) |

### Key Data Structures
- **Specifications**: JSON object `{"material": "...", "pressure_rating": "..."}`
- **Image URLs**: JSON array `["/images/product.jpg"]`
- **Capabilities**: JSON array `["Capability 1", "Capability 2"]`

---

## 🛡️ Security
- Admin session tokens (SHA-256 hashed passwords, 24h expiry)
- CORS configured for API routes
- Input validation on inquiry form (email format, minimum message length)
- Rate limiting: Recommended to add at Cloudflare dashboard level

---

## 🚀 Features NOT Yet Implemented (Roadmap)

### Phase 2
- [ ] Supplier accounts and dashboards
- [ ] Supplier product submission (admin approval flow)
- [ ] Direct inquiry routing to suppliers

### Phase 3
- [ ] Multi-supplier RFQ system
- [ ] Verified supplier badges
- [ ] Ratings and reviews

### Phase 4
- [ ] Full marketplace (pricing + checkout)
- [ ] Payment gateway integration

### Nice-to-Have
- [ ] Image upload to R2 (currently uses URL)
- [ ] PDF upload to R2 (currently uses URL)
- [ ] CAPTCHA on inquiry forms
- [ ] Email notifications (configure SENDGRID_API_KEY and ADMIN_EMAIL env vars)
- [ ] Product comparison tool
- [ ] AI-assisted product tagging

---

## 📦 Deployment

### Local Development
```bash
npm run db:migrate:local   # Apply DB migrations
npm run build              # Build the app
pm2 start ecosystem.config.cjs  # Start with PM2
```

### Cloudflare Pages Deployment
```bash
# 1. Create D1 database on Cloudflare
npx wrangler d1 create hyprocure-production

# 2. Update wrangler.jsonc with the real database_id

# 3. Apply migrations to production
npm run db:migrate:prod

# 4. Deploy
npm run deploy
```

### Environment Variables (Cloudflare Secrets)
```bash
npx wrangler pages secret put ADMIN_EMAIL --project-name hyprocure
npx wrangler pages secret put EMAIL_API_KEY --project-name hyprocure
npx wrangler pages secret put ADMIN_SECRET --project-name hyprocure
```

---

## 🔑 Default Admin Credentials
- **Username**: `admin`
- **Password**: `admin123`
- **⚠️ Change immediately in production!**

---

## 👤 User Guide

### For Buyers (Visitors)
1. Browse products by category from the home page or Products menu
2. Use search and filters on the products page
3. Click "View Details" to see full specifications and technical data
4. Use the inquiry form on any product or service page to contact the platform
5. Download datasheets when available (PDF button in Downloads tab)

### For Admins
1. Go to `/admin/login` and sign in
2. **Dashboard**: View real-time stats and recent inquiries
3. **Inquiries**: View, reply, update status, export CSV
4. **Products**: Add/edit/delete products with full spec management
5. **Categories**: Manage category hierarchy
6. **Services**: Manage service listings

---

*Last Updated: April 2025 | Platform Status: ✅ Active (Development)*
