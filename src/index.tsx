import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import { renderer } from './renderer'
import { Navbar, Footer, InquiryForm, Breadcrumb, ProductCard } from './components'
import productsRoute from './routes/products'
import categoriesRoute from './routes/categories'
import inquiriesRoute from './routes/inquiries'
import servicesRoute from './routes/services'
import adminRoute from './routes/admin'
import supplierSignupRoute from './routes/supplier_signup'
import { Bindings } from './types'

const app = new Hono<{ Bindings: Bindings }>()

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowHeaders: ['Content-Type', 'X-Admin-Token'],
}))

// Serve static assets (images, js, css, favicon)
app.use('/static/*', serveStatic({ root: './' }))
app.use('/images/*', serveStatic({ root: './public' }))

app.use('*', renderer)

// Mount API routes
app.route('/api/products', productsRoute)
app.route('/api/categories', categoriesRoute)
app.route('/api/inquiries', inquiriesRoute)
app.route('/api/services', servicesRoute)
app.route('/api/admin', adminRoute)
app.route('/api/supplier-signup', supplierSignupRoute)

// ========================
// FRONTEND PAGES
// ========================

// HOME PAGE
app.get('/', async (c) => {
  let featuredProducts: any[] = []
  let categories: any[] = []

  try {
    const [prodResult, catResult] = await Promise.all([
      c.env.DB.prepare(`
        SELECT p.*, c.name as category_name, c.slug as category_slug
        FROM products p LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.status = 'active' AND p.featured = 1
        ORDER BY p.created_at DESC LIMIT 6
      `).all(),
      c.env.DB.prepare(`
        SELECT c.*, COUNT(DISTINCT p.id) as product_count
        FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.status = 'active'
        WHERE c.parent_id IS NULL
        GROUP BY c.id ORDER BY c.sort_order ASC
      `).all(),
    ])
    featuredProducts = prodResult.results as any[]
    categories = catResult.results as any[]
  } catch (e) {
    console.error('Home page DB error:', e)
  }

  return c.render(
    <div class="flex flex-col min-h-screen">
      <Navbar currentPath="/" />

      {/* HERO */}
      <section class="hero-gradient text-white relative overflow-hidden">
        <div class="absolute inset-0 opacity-5">
          <div class="absolute inset-0" style={{backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")"}}></div>
        </div>
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 relative">
          <div class="max-w-3xl">
            <div class="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <span class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              India's Dedicated Hydrogen Sourcing Platform
            </div>
            <h1 class="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Source Hydrogen<br/>
              <span class="text-accent">Components</span> &amp;<br/>
              Systems in India
            </h1>
            <p class="text-lg md:text-xl text-blue-100 leading-relaxed mb-8 max-w-2xl">
              H2Procure connects EPCs, OEMs, and researchers with verified suppliers of electrolyzers, fuel cells, storage systems, and balance-of-plant components across the hydrogen value chain.
            </p>
            <div class="flex flex-wrap gap-3">
              <a href="/products" class="btn-accent px-6 py-3.5 rounded-xl font-semibold text-base flex items-center gap-2 shadow-lg">
                <i class="fas fa-search"></i> Browse Products
              </a>
              <a href="/contact" class="bg-white/10 border border-white/30 hover:bg-white/20 text-white px-6 py-3.5 rounded-xl font-semibold text-base flex items-center gap-2 transition-all">
                <i class="fas fa-paper-plane"></i> Submit RFQ
              </a>
            </div>
            <div class="mt-10 flex flex-wrap gap-6 text-sm text-blue-200">
              <div class="flex items-center gap-2"><i class="fas fa-check-circle text-green-400"></i>Verified Technical Specs</div>
              <div class="flex items-center gap-2"><i class="fas fa-check-circle text-green-400"></i>India-Focused Sourcing</div>
              <div class="flex items-center gap-2"><i class="fas fa-check-circle text-green-400"></i>Direct Supplier Connect</div>
            </div>

            {/* H2NI Initiative Strip */}
            <div class="mt-8 inline-flex items-center gap-3 bg-white/8 border border-white/15 rounded-xl px-4 py-2.5 backdrop-blur-sm">
              <img
                src="/images/h2ni-logo-icon.png"
                alt="Hydrogen Network India"
                class="h-8 w-auto object-contain opacity-90"
                loading="lazy"
              />
              <div class="border-l border-white/20 pl-3">
                <p class="text-[10px] text-blue-300 uppercase tracking-widest font-semibold leading-none mb-0.5">An Initiative by</p>
                <p class="text-sm font-semibold text-white leading-none">Hydrogen Network India</p>
              </div>
            </div>
          </div>
        </div>
        {/* Decorative wave */}
        <div class="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full">
            <path d="M0,60 C360,0 1080,60 1440,0 L1440,60 Z" fill="rgb(249,250,251)"/>
          </svg>
        </div>
      </section>

      {/* VALUE PROPOSITIONS */}
      <section class="bg-gray-50 py-10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: 'fa-atom', title: 'H2-Focus', desc: 'Dedicated to the hydrogen value chain', color: 'text-primary' },
              { icon: 'fa-industry', title: 'B2B Sourcing', desc: 'For EPCs, OEMs & researchers', color: 'text-accent' },
              { icon: 'fa-file-pdf', title: 'Technical Data', desc: 'Data sheets & specs available', color: 'text-green-600' },
              { icon: 'fa-map-marker-alt', title: 'India-First', desc: 'Local sourcing & support', color: 'text-purple-600' },
            ].map(item => (
              <div class="bg-white rounded-xl p-4 flex items-center gap-3 shadow-sm border border-gray-100">
                <div class={`w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0 ${item.color}`}>
                  <i class={`fas ${item.icon} text-lg`}></i>
                </div>
                <div>
                  <div class="font-semibold text-gray-900 text-sm">{item.title}</div>
                  <div class="text-xs text-gray-500">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section class="py-14 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="text-center mb-10">
            <span class="text-xs font-bold text-accent uppercase tracking-widest">Product Categories</span>
            <h2 class="font-display text-3xl font-bold text-gray-900 mt-2">Explore the Hydrogen Value Chain</h2>
            <p class="text-gray-500 mt-2 max-w-xl mx-auto">From production to end-use, find every component you need for your hydrogen project</p>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.length > 0 ? categories.map((cat: any) => (
              <a href={`/products?category=${cat.slug}`} class="category-card bg-gray-50 rounded-xl p-4 text-center group transition-all hover:shadow-md">
                <div class="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-primary transition-colors">
                  <i class={`fas ${cat.icon || 'fa-atom'} text-xl text-primary group-hover:text-white transition-colors`}></i>
                </div>
                <h3 class="font-semibold text-gray-900 text-sm mb-1 group-hover:text-primary transition-colors">{cat.name}</h3>
                <p class="text-xs text-gray-400">{cat.product_count || 0} products</p>
              </a>
            )) : [
              { icon: 'fa-bolt', name: 'Electrolyzers & Fuel Cells', slug: 'electrolyzers-fuel-cells' },
              { icon: 'fa-database', name: 'Storage Systems', slug: 'storage-systems' },
              { icon: 'fa-gauge-high', name: 'Sensors & Instruments', slug: 'sensors-instrumentation' },
              { icon: 'fa-wrench', name: 'Valves & Fittings', slug: 'valves-fittings' },
              { icon: 'fa-sitemap', name: 'Balance of Plant', slug: 'balance-of-plant' },
              { icon: 'fa-layer-group', name: 'Membranes & Materials', slug: 'membranes-materials' },
              { icon: 'fa-gas-pump', name: 'Refuelling Infra', slug: 'refuelling-infrastructure' },
              { icon: 'fa-atom', name: 'Hydrogen Gas', slug: 'hydrogen-gas' },
            ].map((cat: any) => (
              <a href={`/products?category=${cat.slug}`} class="category-card bg-gray-50 rounded-xl p-4 text-center group transition-all hover:shadow-md">
                <div class="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-primary transition-colors">
                  <i class={`fas ${cat.icon} text-xl text-primary group-hover:text-white transition-colors`}></i>
                </div>
                <h3 class="font-semibold text-gray-900 text-sm mb-1 group-hover:text-primary transition-colors">{cat.name}</h3>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section class="py-14 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="flex items-center justify-between mb-8">
            <div>
              <span class="text-xs font-bold text-accent uppercase tracking-widest">Featured Products</span>
              <h2 class="font-display text-3xl font-bold text-gray-900 mt-1">Top Hydrogen Products</h2>
            </div>
            <a href="/products" class="btn-outline px-4 py-2 rounded-lg text-sm font-semibold hidden sm:flex items-center gap-2">
              View All <i class="fas fa-arrow-right"></i>
            </a>
          </div>

          {featuredProducts.length > 0 ? (
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map(p => <ProductCard product={p} />)}
            </div>
          ) : (
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: 'PEM Electrolyzer Stack 5kW', slug: 'pem-electrolyzer-stack-5kw', category_name: 'Electrolyzers & Fuel Cells', short_description: 'High-efficiency PEM electrolyzer for green hydrogen production', featured: 1, image_urls: null },
                { name: 'Type IV Hydrogen Cylinder 70MPa', slug: 'type-iv-hydrogen-cylinder-70mpa', category_name: 'Storage Systems', short_description: 'Carbon fibre composite cylinder at 700 bar', featured: 1, image_urls: null },
                { name: 'Hydrogen Leak Detector', slug: 'hydrogen-leak-detector-electrochemical', category_name: 'Sensors & Instrumentation', short_description: 'Fixed-point electrochemical H₂ detector for industrial safety', featured: 1, image_urls: null },
              ].map(p => <ProductCard product={p} />)}
            </div>
          )}

          <div class="text-center mt-8 sm:hidden">
            <a href="/products" class="btn-outline px-6 py-3 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
              View All Products <i class="fas fa-arrow-right"></i>
            </a>
          </div>
        </div>
      </section>

      {/* WHY HYPROCURE */}
      <section class="py-16 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span class="text-xs font-bold text-accent uppercase tracking-widest">Why H2Procure</span>
              <h2 class="font-display text-3xl font-bold text-gray-900 mt-2 mb-4">Built for India's Hydrogen Industry</h2>
              <p class="text-gray-500 leading-relaxed mb-8">Supporting India's Green Hydrogen Mission.<br/>H2Procure is the dedicated sourcing layer — technical, trustworthy, and India-first.</p>
              <div class="space-y-4">
                {[
                  { icon: 'fa-search', title: 'Technical-First Discovery', desc: 'Specifications, datasheets, and certifications front and center. No fluff.' },
                  { icon: 'fa-handshake', title: 'Direct Supplier Connect', desc: 'Inquiries routed to verified suppliers for fast response times.' },
                  { icon: 'fa-flag', title: 'India-Focused Sourcing', desc: 'Local importers, OEM distributors, and indigenous manufacturers.' },
                  { icon: 'fa-shield-alt', title: 'Centralized Quality Control', desc: 'Admin-approved listings ensure only credible products are listed.' },
                ].map(item => (
                  <div class="flex gap-4">
                    <div class="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <i class={`fas ${item.icon} text-primary`}></i>
                    </div>
                    <div>
                      <h4 class="font-semibold text-gray-900 text-sm">{item.title}</h4>
                      <p class="text-gray-500 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              {[
                { num: '100+', label: 'Products Listed', icon: 'fa-boxes-stacked', color: 'bg-primary' },
                { num: '8', label: 'Categories', icon: 'fa-th-large', color: 'bg-accent' },
                { num: '₹0', label: 'Listing Fee', icon: 'fa-tag', color: 'bg-green-600' },
                { num: '24h', label: 'Response SLA', icon: 'fa-clock', color: 'bg-purple-600' },
              ].map(stat => (
                <div class="bg-gray-50 rounded-2xl p-6 text-center border border-gray-100">
                  <div class={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                    <i class={`fas ${stat.icon} text-white text-xl`}></i>
                  </div>
                  <div class="font-display text-3xl font-bold text-gray-900">{stat.num}</div>
                  <div class="text-sm text-gray-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SUPPLIER SIGN-UP ─────────────────────────────────────── */}
      <section id="supplier-signup-section" class="py-20 bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 relative overflow-hidden">
        {/* subtle grid pattern */}
        <div class="absolute inset-0 opacity-5" style={{backgroundImage:"url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.6'%3E%3Crect x='0' y='0' width='1' height='40'/%3E%3Crect x='0' y='0' width='40' height='1'/%3E%3C/g%3E%3C/svg%3E\")"}}></div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 relative">
          {/* Section header */}
          <div class="text-center mb-12">
            <span class="inline-flex items-center gap-2 bg-accent/20 border border-accent/30 text-accent text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
              <i class="fas fa-store"></i> Become a Supplier
            </span>
            <h2 class="font-display text-3xl md:text-4xl font-bold text-white mt-2 mb-4">
              List Your Products on H2Procure
            </h2>
            <p class="text-slate-300 text-lg max-w-2xl mx-auto">
              Join India's dedicated hydrogen sourcing platform. Reach EPCs, OEMs, and research institutions actively looking for hydrogen components.
            </p>
          </div>

          <div class="grid lg:grid-cols-5 gap-10 items-start">
            {/* Left: Benefits column */}
            <div class="lg:col-span-2 space-y-6">
              {/* Why list card */}
              <div class="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
                <h3 class="text-white font-semibold text-lg mb-5 flex items-center gap-2">
                  <i class="fas fa-star text-accent"></i> Why list on H2Procure?
                </h3>
                <ul class="space-y-4">
                  {[
                    { icon: 'fa-bullseye',      title: 'Targeted Audience',     desc: 'Reach qualified buyers actively sourcing hydrogen equipment' },
                    { icon: 'fa-file-alt',       title: 'Technical Showcase',    desc: 'Host datasheets, specs, and certifications in one place' },
                    { icon: 'fa-tag',            title: '₹0 Listing Fee',        desc: 'Free for early partners during our launch phase' },
                    { icon: 'fa-envelope-open',  title: 'Direct Inquiry Routing',desc: 'Buyer inquiries arrive straight in your inbox' },
                    { icon: 'fa-shield-alt',     title: 'Verified Badge',        desc: 'Admin-reviewed listings build buyer trust' },
                  ].map(b => (
                    <li class="flex gap-3 items-start">
                      <div class="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                        <i class={`fas ${b.icon} text-accent text-xs`}></i>
                      </div>
                      <div>
                        <p class="text-white text-sm font-semibold">{b.title}</p>
                        <p class="text-slate-400 text-xs leading-relaxed">{b.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stat pills */}
              <div class="grid grid-cols-2 gap-3">
                {[
                  { num: '100+', label: 'Products Listed' },
                  { num: '8',    label: 'Categories' },
                  { num: '24h',  label: 'Review SLA' },
                  { num: '₹0',   label: 'Listing Fee' },
                ].map(s => (
                  <div class="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                    <div class="text-2xl font-display font-bold text-white">{s.num}</div>
                    <div class="text-xs text-slate-400 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Form */}
            <div class="lg:col-span-3">
              <div class="bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Form header */}
                <div class="bg-primary px-6 py-5">
                  <h3 class="text-white font-display font-bold text-xl">Supplier Registration</h3>
                  <p class="text-blue-100 text-sm mt-1">Fill in your details and our team will review &amp; onboard you within 2 business days</p>
                </div>

                <form id="supplier-signup-form" onsubmit="submitSupplierSignup(event)" class="p-6 space-y-5">
                  {/* Row 1: Company + Rep Name */}
                  <div class="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label for="ss-company" class="block text-sm font-semibold text-gray-700 mb-1.5">
                        Company Name <span class="text-red-500">*</span>
                      </label>
                      <div class="relative">
                        <i class="fas fa-building absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="text" id="ss-company" name="company_name" required placeholder="Acme Hydrogen Pvt. Ltd."
                          class="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
                      </div>
                    </div>
                    <div>
                      <label for="ss-rep" class="block text-sm font-semibold text-gray-700 mb-1.5">
                        Representative Name <span class="text-red-500">*</span>
                      </label>
                      <div class="relative">
                        <i class="fas fa-user absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="text" id="ss-rep" name="rep_name" required placeholder="Raj Sharma"
                          class="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Email + Phone */}
                  <div class="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label for="ss-email" class="block text-sm font-semibold text-gray-700 mb-1.5">
                        Business Email <span class="text-red-500">*</span>
                      </label>
                      <div class="relative">
                        <i class="fas fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="email" id="ss-email" name="email" required placeholder="you@company.com"
                          class="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
                      </div>
                    </div>
                    <div>
                      <label for="ss-phone" class="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
                      <div class="relative">
                        <i class="fas fa-phone absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="tel" id="ss-phone" name="phone" placeholder="+91 98765 43210"
                          class="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Website + City/State */}
                  <div class="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label for="ss-website" class="block text-sm font-semibold text-gray-700 mb-1.5">Company Website</label>
                      <div class="relative">
                        <i class="fas fa-globe absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="url" id="ss-website" name="website" placeholder="https://yourcompany.com"
                          class="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
                      </div>
                    </div>
                    <div>
                      <label for="ss-gst" class="block text-sm font-semibold text-gray-700 mb-1.5">GST Number</label>
                      <div class="relative">
                        <i class="fas fa-id-badge absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input type="text" id="ss-gst" name="gst_number" placeholder="22AAAAA0000A1Z5"
                          class="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent uppercase" />
                      </div>
                    </div>
                  </div>

                  {/* Row 4: City + State */}
                  <div class="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label for="ss-city" class="block text-sm font-semibold text-gray-700 mb-1.5">City</label>
                      <input type="text" id="ss-city" name="city" placeholder="Mumbai"
                        class="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
                    </div>
                    <div>
                      <label for="ss-state" class="block text-sm font-semibold text-gray-700 mb-1.5">State</label>
                      <select id="ss-state" name="state"
                        class="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white">
                        <option value="">Select state</option>
                        {['Andhra Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'].map(st => (
                          <option value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Product categories checkboxes */}
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                      Product Categories <span class="text-xs font-normal text-gray-400">(select all that apply)</span>
                    </label>
                    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        'Electrolyzers & Fuel Cells',
                        'Storage Systems',
                        'Sensors & Instrumentation',
                        'Valves & Fittings',
                        'Balance of Plant',
                        'Membranes & Materials',
                        'Refuelling Infrastructure',
                        'Hydrogen Gas',
                        'Other',
                      ].map(cat => (
                        <label class="flex items-center gap-2 cursor-pointer group">
                          <input type="checkbox" name="product_categories" value={cat}
                            class="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary flex-shrink-0" />
                          <span class="text-xs text-gray-600 group-hover:text-primary transition-colors leading-tight">{cat}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Annual turnover */}
                  <div>
                    <label for="ss-turnover" class="block text-sm font-semibold text-gray-700 mb-1.5">
                      Annual Turnover (approximate)
                    </label>
                    <select id="ss-turnover" name="annual_turnover"
                      class="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white">
                      <option value="">Prefer not to say</option>
                      <option value="Under ₹1 Cr">Under ₹1 Crore</option>
                      <option value="₹1–5 Cr">₹1 – 5 Crore</option>
                      <option value="₹5–25 Cr">₹5 – 25 Crore</option>
                      <option value="₹25–100 Cr">₹25 – 100 Crore</option>
                      <option value="Above ₹100 Cr">Above ₹100 Crore</option>
                    </select>
                  </div>

                  {/* Product description */}
                  <div>
                    <label for="ss-products" class="block text-sm font-semibold text-gray-700 mb-1.5">
                      Products / Services to List <span class="text-red-500">*</span>
                    </label>
                    <textarea id="ss-products" name="product_description" required rows={4}
                      placeholder="Describe the hydrogen products or services you manufacture, distribute, or import. Include model names, specs, certifications, or any other relevant details…"
                      class="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"></textarea>
                    <p class="text-xs text-gray-400 mt-1">Minimum 20 characters</p>
                  </div>

                  {/* Additional message */}
                  <div>
                    <label for="ss-message" class="block text-sm font-semibold text-gray-700 mb-1.5">
                      Additional Notes <span class="text-xs font-normal text-gray-400">(optional)</span>
                    </label>
                    <textarea id="ss-message" name="message" rows={2}
                      placeholder="Certifications, export markets, partnerships, or anything else you'd like us to know…"
                      class="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"></textarea>
                  </div>

                  {/* Terms note */}
                  <p class="text-xs text-gray-400 leading-relaxed">
                    <i class="fas fa-lock mr-1 text-gray-300"></i>
                    Your information is kept confidential and used only to review your listing application. By submitting you agree to our
                    <a href="/about" class="text-primary hover:underline ml-1">platform terms</a>.
                  </p>

                  {/* Submit button */}
                  <button type="submit" id="ss-submit-btn"
                    class="w-full btn-primary py-3.5 rounded-xl font-semibold text-base flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all">
                    <i class="fas fa-paper-plane"></i>
                    Submit Supplier Application
                  </button>
                </form>

                {/* Success state */}
                <div id="supplier-signup-success" class="hidden p-10 text-center">
                  <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="fas fa-check-circle text-green-500 text-3xl"></i>
                  </div>
                  <h4 class="font-display font-bold text-xl text-gray-900 mb-2">Application Received!</h4>
                  <p class="text-gray-500 text-sm leading-relaxed max-w-sm mx-auto">
                    Thank you for your interest in listing on H2Procure. Our team will review your application and reach out within <strong>2 business days</strong>.
                  </p>
                  <a href="mailto:admin@h2network.in" class="mt-6 inline-flex items-center gap-2 text-primary text-sm font-medium hover:underline">
                    <i class="fas fa-envelope"></i> admin@h2network.in
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section class="hero-gradient text-white py-16">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 class="font-display text-3xl md:text-4xl font-bold mb-4">Ready to Source Hydrogen Components?</h2>
          <p class="text-blue-100 text-lg mb-8">Submit your requirements and we'll connect you with the right suppliers across India.</p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/products" class="bg-white text-primary px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center gap-2">
              <i class="fas fa-search"></i> Browse Products
            </a>
            <a href="/contact" class="btn-accent px-8 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg">
              <i class="fas fa-paper-plane"></i> Submit RFQ
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>,
    { title: 'H2Procure – India\'s Hydrogen Sourcing Platform' }
  )
})

// PRODUCTS LISTING PAGE
app.get('/products', async (c) => {
  const { category, subcategory, search } = c.req.query()
  let products: any[] = []
  let categories: any[] = []
  let currentCategory: any = null
  let subcategories: any[] = []
  let total = 0

  try {
    const [catResult] = await Promise.all([
      c.env.DB.prepare(`SELECT * FROM categories WHERE parent_id IS NULL ORDER BY sort_order ASC`).all(),
    ])
    categories = catResult.results as any[]

    if (category) {
      const catData = await c.env.DB.prepare('SELECT * FROM categories WHERE slug = ?').bind(category).first()
      currentCategory = catData
      if (catData) {
        const subData = await c.env.DB.prepare('SELECT * FROM categories WHERE parent_id = ? ORDER BY sort_order ASC').bind((catData as any).id).all()
        subcategories = subData.results as any[]
      }
    }

    let query = `SELECT p.*, c.name as category_name, c.slug as category_slug, sc.name as subcategory_name
                 FROM products p LEFT JOIN categories c ON p.category_id = c.id
                 LEFT JOIN categories sc ON p.subcategory_id = sc.id WHERE p.status = 'active'`
    const params: (string | number)[] = []

    if (category) { query += ` AND c.slug = ?`; params.push(category) }
    if (subcategory) { query += ` AND sc.slug = ?`; params.push(subcategory) }
    if (search) { query += ` AND (p.name LIKE ? OR p.short_description LIKE ?)`; params.push(`%${search}%`, `%${search}%`) }

    query += ` ORDER BY p.featured DESC, p.created_at DESC`
    const result = await c.env.DB.prepare(query).bind(...params).all()
    products = result.results as any[]
    total = products.length
  } catch (e) {
    console.error('Products page error:', e)
  }

  const title = currentCategory ? `${currentCategory.name} – H2Procure` : 'All Products – H2Procure'

  return c.render(
    <div class="flex flex-col min-h-screen">
      <Navbar currentPath="/products" />

      {/* Page Header */}
      <div class="bg-primary text-white py-10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumb items={[
            { label: 'Home', href: '/' },
            { label: 'Products', href: '/products' },
            ...(currentCategory ? [{ label: currentCategory.name }] : [])
          ]} />
          <h1 class="font-display text-3xl font-bold">
            {currentCategory ? currentCategory.name : 'All Products'}
          </h1>
          <p class="text-blue-200 mt-1 text-sm">
            {currentCategory?.description || 'Browse hydrogen components, systems, and equipment'}
          </p>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        <div class="flex gap-8">
          {/* Sidebar Filters */}
          <aside class="w-56 flex-shrink-0 hidden lg:block">
            <div class="bg-white rounded-xl border border-gray-200 p-4 sticky top-20">
              <h3 class="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">Categories</h3>
              <ul class="space-y-0.5">
                <li>
                  <a href="/products" class={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${!category ? 'bg-primary text-white' : 'text-gray-700 hover:bg-primary-50 hover:text-primary'}`}>
                    <span>All Products</span>
                  </a>
                </li>
                {categories.map((cat: any) => (
                  <li>
                    <a href={`/products?category=${cat.slug}`} 
                      class={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${category === cat.slug ? 'bg-primary text-white' : 'text-gray-700 hover:bg-primary-50 hover:text-primary'}`}>
                      <span class="flex items-center gap-2">
                        <i class={`fas ${cat.icon || 'fa-circle'} text-xs w-4`}></i>
                        {cat.name}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              {subcategories.length > 0 && (
                <div class="mt-4 pt-4 border-t border-gray-100">
                  <h3 class="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">Subcategories</h3>
                  <ul class="space-y-0.5">
                    {subcategories.map((sub: any) => (
                      <li>
                        <a href={`/products?category=${category}&subcategory=${sub.slug}`}
                          class={`block px-3 py-2 rounded-lg text-sm transition-colors ${subcategory === sub.slug ? 'bg-primary-50 text-primary font-medium' : 'text-gray-700 hover:bg-primary-50 hover:text-primary'}`}>
                          {sub.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <div class="flex-1 min-w-0">
            {/* Search + Filter Bar */}
            <div class="flex flex-col sm:flex-row gap-3 mb-6">
              <div class="relative flex-1">
                <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                <input type="text" id="product-search" placeholder="Search products, specifications..." 
                  value={search || ''}
                  class="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  onkeydown={`if(event.key==='Enter'){window.location='/products?${category?'category='+category+'&':''}search='+encodeURIComponent(this.value)}`}
                />
              </div>
              <div class="flex gap-2">
                <select onchange="window.location=`/products?category=${encodeURIComponent(this.value)}`"
                  class="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary lg:hidden">
                  <option value="">All Categories</option>
                  {categories.map((cat: any) => (
                    <option value={cat.slug} selected={category === cat.slug}>{cat.name}</option>
                  ))}
                </select>
                <button onclick={`window.location='/products?${category?'category='+category+'&':''}search='+encodeURIComponent(document.getElementById('product-search').value)`}
                  class="btn-primary px-4 py-2.5 rounded-lg text-sm font-medium">
                  Search
                </button>
              </div>
            </div>

            {/* Results count */}
            <div class="flex items-center justify-between mb-4">
              <p class="text-sm text-gray-500">
                {search ? `Search results for "${search}" — ` : ''}
                <span class="font-medium text-gray-900">{total}</span> {total === 1 ? 'product' : 'products'} found
              </p>
            </div>

            {/* Products Grid */}
            {products.length > 0 ? (
              <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {products.map(p => <ProductCard product={p} />)}
              </div>
            ) : (
              <div class="text-center py-20 bg-white rounded-xl border border-gray-200">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i class="fas fa-search text-2xl text-gray-400"></i>
                </div>
                <h3 class="font-semibold text-gray-800 mb-2">No products found</h3>
                <p class="text-gray-500 text-sm mb-4">Try adjusting your filters or search terms</p>
                <a href="/products" class="btn-primary px-6 py-2.5 rounded-lg text-sm font-medium">Clear Filters</a>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>,
    { title }
  )
})

// PRODUCT DETAIL PAGE
app.get('/products/:slug', async (c) => {
  const slug = c.req.param('slug')
  let product: any = null
  let relatedProducts: any[] = []

  try {
    product = await c.env.DB.prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug, sc.name as subcategory_name
      FROM products p LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN categories sc ON p.subcategory_id = sc.id
      WHERE p.slug = ? AND p.status = 'active'
    `).bind(slug).first()

    if (product) {
      const relResult = await c.env.DB.prepare(`
        SELECT p.*, c.name as category_name, c.slug as category_slug
        FROM products p LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.category_id = ? AND p.id != ? AND p.status = 'active'
        LIMIT 3
      `).bind((product as any).category_id, (product as any).id).all()
      relatedProducts = relResult.results as any[]
    }
  } catch (e) {
    console.error('Product detail error:', e)
  }

  if (!product) {
    return c.render(
      <div class="flex flex-col min-h-screen">
        <Navbar />
        <div class="flex-1 flex items-center justify-center py-20">
          <div class="text-center">
            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i class="fas fa-search text-3xl text-gray-400"></i>
            </div>
            <h1 class="font-display text-2xl font-bold text-gray-900 mb-2">Product Not Found</h1>
            <p class="text-gray-500 mb-6">The product you're looking for doesn't exist or has been removed.</p>
            <a href="/products" class="btn-primary px-6 py-3 rounded-xl font-medium">Browse Products</a>
          </div>
        </div>
        <Footer />
      </div>,
      { title: 'Product Not Found – H2Procure' }
    )
  }

  const images = (() => { try { return JSON.parse((product as any).image_urls || '[]') } catch { return [] } })()
  const specs = (() => { try { return JSON.parse((product as any).specifications || '{}') } catch { return {} } })()
  const specEntries = Object.entries(specs)

  return c.render(
    <div class="flex flex-col min-h-screen">
      <Navbar currentPath="/products" />

      {/* Breadcrumb */}
      <div class="bg-gray-50 border-b border-gray-200 py-4">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumb items={[
            { label: 'Home', href: '/' },
            { label: 'Products', href: '/products' },
            { label: (product as any).category_name, href: `/products?category=${(product as any).category_slug}` },
            { label: (product as any).name }
          ]} />
        </div>
      </div>

      {/* Product Detail */}
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        <div class="grid lg:grid-cols-5 gap-8">
          {/* Left: Image Gallery */}
          <div class="lg:col-span-3">
            <div class="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
              {/* Main Image with prev/next arrows */}
              <div class="aspect-[16/10] bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center relative overflow-hidden" id="gallery-wrap">
                {images.length > 0 ? images.map((img: string, i: number) => (
                  <img
                    id={`gslide-${i}`}
                    src={img}
                    alt={`${(product as any).name} — image ${i+1}`}
                    class={`absolute inset-0 w-full h-full object-contain p-6 transition-opacity duration-300 ${i === 0 ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                    onerror="this.style.display='none'"
                  />
                )) : null}
                <div id="no-img" class={`absolute inset-0 flex flex-col items-center justify-center ${images.length > 0 ? 'hidden' : 'flex'}`}>
                  <i class="fas fa-atom text-8xl text-primary-200 mb-4"></i>
                  <span class="text-primary-300 text-sm font-medium">Product Image Coming Soon</span>
                </div>

                {/* Prev / Next arrows — only when >1 image */}
                {images.length > 1 ? (
                  <>
                    <button
                      onclick={`galleryNav(-1,${images.length})`}
                      class="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 hover:bg-white border border-gray-200 rounded-full shadow flex items-center justify-center text-gray-700 hover:text-primary transition-all z-10"
                      aria-label="Previous image">
                      <i class="fas fa-chevron-left text-sm"></i>
                    </button>
                    <button
                      onclick={`galleryNav(1,${images.length})`}
                      class="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 hover:bg-white border border-gray-200 rounded-full shadow flex items-center justify-center text-gray-700 hover:text-primary transition-all z-10"
                      aria-label="Next image">
                      <i class="fas fa-chevron-right text-sm"></i>
                    </button>
                    {/* Dot indicators */}
                    <div class="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
                      {images.map((_: string, i: number) => (
                        <button
                          id={`gdot-${i}`}
                          onclick={`galleryGoTo(${i},${images.length})`}
                          class={`w-2 h-2 rounded-full transition-all ${i === 0 ? 'bg-primary w-4' : 'bg-gray-300 hover:bg-gray-400'}`}
                          aria-label={`Go to image ${i+1}`}
                        />
                      ))}
                    </div>
                  </>
                ) : null}

                {(product as any).featured ? (
                  <span class="absolute top-4 right-4 bg-accent text-white text-xs font-bold px-3 py-1 rounded-full z-10">Featured</span>
                ) : null}

                {/* Image counter badge */}
                {images.length > 1 ? (
                  <span id="gallery-counter" class="absolute top-4 left-4 bg-black/40 text-white text-xs px-2 py-1 rounded-full z-10">
                    1 / {images.length}
                  </span>
                ) : null}
              </div>

              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div class="flex gap-2 p-3 border-t border-gray-100 overflow-x-auto">
                  {images.map((img: string, i: number) => (
                    <button
                      id={`gthumb-${i}`}
                      onclick={`galleryGoTo(${i},${images.length})`}
                      class={`w-16 h-16 flex-shrink-0 border-2 rounded-lg overflow-hidden transition-all ${i === 0 ? 'border-primary shadow-sm' : 'border-gray-200 hover:border-primary/50'}`}>
                      <img src={img} alt={`Thumbnail ${i+1}`} class="w-full h-full object-contain p-1"
                        onerror="this.parentElement.style.display='none'" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Tabs: Description / Specifications / Downloads */}
            <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div class="flex border-b border-gray-200">
                {['Description', 'Specifications', 'Downloads'].map((tab, i) => (
                  <button 
                    class={`tab-btn flex-1 py-3.5 text-sm font-medium text-gray-600 hover:text-primary transition-colors ${i === 0 ? 'active' : ''}`}
                    onclick={`switchTab('${tab.toLowerCase()}')`}>
                    {tab}
                  </button>
                ))}
              </div>
              <div class="p-6">
                {/* Description Tab */}
                <div id="tab-description" class="tab-content active">
                  <div class="prose prose-sm max-w-none text-gray-700 leading-relaxed">
                    {(product as any).description ? (
                      <p>{(product as any).description}</p>
                    ) : (
                      <p class="text-gray-400 italic">Detailed description coming soon. Please submit an inquiry for more information.</p>
                    )}
                  </div>
                </div>

                {/* Specifications Tab */}
                <div id="tab-specifications" class="tab-content">
                  {specEntries.length > 0 ? (
                    <div class="overflow-x-auto">
                      <table class="w-full text-sm">
                        <thead>
                          <tr class="bg-primary-50">
                            <th class="text-left py-2.5 px-4 text-primary font-semibold text-xs uppercase tracking-wider w-1/2">Parameter</th>
                            <th class="text-left py-2.5 px-4 text-primary font-semibold text-xs uppercase tracking-wider w-1/2">Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {specEntries.map(([key, value], i) => (
                            <tr class={`spec-row border-b border-gray-100 ${i % 2 === 0 ? '' : 'bg-gray-50'}`}>
                              <td class="py-2.5 px-4 font-medium text-gray-700 capitalize">{key.replace(/_/g, ' ')}</td>
                              <td class="py-2.5 px-4 text-gray-900">{String(value)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p class="text-gray-400 italic text-sm">Detailed specifications will be listed here. Please request datasheet for full technical data.</p>
                  )}
                </div>

                {/* Downloads Tab */}
                <div id="tab-downloads" class="tab-content">
                  {(product as any).pdf_url ? (
                    <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div class="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0">
                        <i class="fas fa-file-pdf text-red-500 text-2xl"></i>
                      </div>
                      <div class="flex-1">
                        <p class="font-semibold text-gray-900 text-sm">Technical Datasheet</p>
                        <p class="text-xs text-gray-500">{(product as any).name} – Full Technical Data</p>
                      </div>
                      <a href={(product as any).pdf_url} target="_blank" rel="noopener noreferrer"
                        class="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                        <i class="fas fa-download"></i> Download PDF
                      </a>
                    </div>
                  ) : (
                    <div class="text-center py-8">
                      <i class="fas fa-file-pdf text-4xl text-gray-300 mb-3"></i>
                      <p class="text-gray-500 text-sm mb-3">Datasheet not yet uploaded.</p>
                      <p class="text-gray-400 text-xs">Submit an inquiry to request the technical datasheet directly.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Product Info + Inquiry */}
          <div class="lg:col-span-2">
            {/* Product Header */}
            <div class="bg-white rounded-xl border border-gray-200 p-6 mb-4">
              <div class="flex items-center gap-2 mb-3">
                <a href={`/products?category=${(product as any).category_slug}`}
                  class="inline-flex items-center bg-primary-50 text-primary text-xs font-semibold px-2.5 py-1 rounded-full hover:bg-primary hover:text-white transition-colors">
                  {(product as any).category_name}
                </a>
                {(product as any).subcategory_name && (
                  <span class="inline-flex items-center bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full">
                    {(product as any).subcategory_name}
                  </span>
                )}
              </div>
              <h1 class="font-display text-2xl font-bold text-gray-900 mb-3 leading-tight">{(product as any).name}</h1>
              {(product as any).short_description && (
                <p class="text-gray-600 text-sm leading-relaxed">{(product as any).short_description}</p>
              )}
              <div class="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-3">
                <div class="flex items-center gap-2 text-xs text-gray-600">
                  <i class="fas fa-check-circle text-green-500"></i>
                  <span>Technical Specs Available</span>
                </div>
                {(product as any).pdf_url && (
                  <div class="flex items-center gap-2 text-xs text-gray-600">
                    <i class="fas fa-file-pdf text-red-500"></i>
                    <span>Datasheet Available</span>
                  </div>
                )}
                <div class="flex items-center gap-2 text-xs text-gray-600">
                  <i class="fas fa-headset text-primary"></i>
                  <span>Expert Support</span>
                </div>
                <div class="flex items-center gap-2 text-xs text-gray-600">
                  <i class="fas fa-clock text-accent"></i>
                  <span>24h Response SLA</span>
                </div>
              </div>
            </div>

            {/* Inquiry Form */}
            <div id="inquiry">
              <InquiryForm 
                productId={(product as any).id}
                productName={(product as any).name}
                inquiryType="product"
              />
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section class="mt-12">
            <h2 class="font-display text-2xl font-bold text-gray-900 mb-6">Related Products</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProducts.map(p => <ProductCard product={p} />)}
            </div>
          </section>
        )}
      </div>

      <Footer />

      {/* Tab switching script */}
      <script dangerouslySetInnerHTML={{__html: `
        function switchTab(tab) {
          document.querySelectorAll('.tab-btn').forEach((btn, i) => {
            const tabs = ['description', 'specifications', 'downloads'];
            btn.classList.toggle('active', tabs[i] === tab);
          });
          document.querySelectorAll('.tab-content').forEach(el => {
            el.classList.remove('active');
          });
          const tabEl = document.getElementById('tab-' + tab);
          if (tabEl) tabEl.classList.add('active');
        }
      `}} />
    </div>,
    { title: `${(product as any).name} – H2Procure` }
  )
})

// SERVICES PAGE
app.get('/services', async (c) => {
  let services: any[] = []
  try {
    const result = await c.env.DB.prepare(`SELECT * FROM services WHERE status = 'active' ORDER BY category, name`).all()
    services = result.results as any[]
  } catch (e) {
    console.error('Services page error:', e)
  }

  // Group services by category
  const grouped: Record<string, any[]> = {}
  services.forEach(s => {
    if (!grouped[s.category]) grouped[s.category] = []
    grouped[s.category].push(s)
  })

  const categoryMeta: Record<string, { icon: string; anchor: string; color: string }> = {
    'Manufacturing Services': { icon: 'fa-industry', anchor: 'manufacturing', color: 'bg-primary' },
    'Testing & Certification': { icon: 'fa-flask', anchor: 'testing', color: 'bg-green-600' },
    'Engineering & Design': { icon: 'fa-drafting-compass', anchor: 'engineering', color: 'bg-purple-600' },
    'Coating & Plating': { icon: 'fa-paint-roller', anchor: 'coating', color: 'bg-accent' },
  }

  return c.render(
    <div class="flex flex-col min-h-screen">
      <Navbar currentPath="/services" />

      <div class="bg-primary text-white py-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Services' }]} />
          <h1 class="font-display text-3xl font-bold">Hydrogen Industry Services</h1>
          <p class="text-blue-200 mt-2">Manufacturing, testing, engineering, and surface treatment services for hydrogen components</p>
        </div>
      </div>

      {/* Service Category Quick Links */}
      <div class="bg-white border-b border-gray-200 sticky top-16 z-40">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="flex gap-4 overflow-x-auto py-3">
            {Object.entries(categoryMeta).map(([name, meta]) => (
              <a href={`#${meta.anchor}`} class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary transition-colors whitespace-nowrap flex-shrink-0">
                <i class={`fas ${meta.icon} text-primary`}></i> {name}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex-1 w-full">
        {Object.entries(grouped).length > 0 ? (
          Object.entries(grouped).map(([catName, catServices]) => {
            const meta = categoryMeta[catName] || { icon: 'fa-cogs', anchor: catName.toLowerCase(), color: 'bg-primary' }
            return (
              <section id={meta.anchor} class="mb-14 scroll-mt-24">
                <div class="flex items-center gap-3 mb-6">
                  <div class={`w-10 h-10 ${meta.color} rounded-xl flex items-center justify-center`}>
                    <i class={`fas ${meta.icon} text-white`}></i>
                  </div>
                  <div>
                    <h2 class="font-display text-2xl font-bold text-gray-900">{catName}</h2>
                  </div>
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {catServices.map((service: any) => {
                    const caps = (() => { try { return JSON.parse(service.capabilities || '[]') } catch { return [] } })()
                    return (
                      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                        <div class="p-6">
                          <h3 class="font-display text-lg font-bold text-gray-900 mb-2">{service.name}</h3>
                          <p class="text-gray-600 text-sm leading-relaxed mb-4">{service.description}</p>
                          {caps.length > 0 && (
                            <div class="mb-4">
                              <h4 class="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Capabilities</h4>
                              <ul class="grid grid-cols-1 gap-1.5">
                                {caps.slice(0, 5).map((cap: string) => (
                                  <li class="flex items-start gap-2 text-xs text-gray-600">
                                    <i class="fas fa-check-circle text-green-500 mt-0.5 flex-shrink-0"></i>
                                    {cap}
                                  </li>
                                ))}
                                {caps.length > 5 && (
                                  <li class="text-xs text-gray-400">+{caps.length - 5} more capabilities...</li>
                                )}
                              </ul>
                            </div>
                          )}
                          <a href={`/services/${service.slug}`} class="text-primary text-sm font-medium hover:underline flex items-center gap-1">
                            View Details <i class="fas fa-arrow-right text-xs"></i>
                          </a>
                        </div>
                        <div class="px-6 pb-6">
                          <button onclick={`openServiceInquiry('${service.id}', '${service.name}')`}
                            class="w-full btn-primary py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2">
                            <i class="fas fa-paper-plane"></i> Request This Service
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })
        ) : (
          // Fallback static services display
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              { name: 'Custom Electrolyzer Manufacturing', category: 'Manufacturing Services', icon: 'fa-industry', caps: ['MEA fabrication and testing', 'Bipolar plate manufacturing', 'Stack assembly and leak testing', 'Performance characterization', 'Custom endplate design'] },
              { name: 'Hydrogen Component Testing & Certification', category: 'Testing & Certification', icon: 'fa-flask', caps: ['Pressure cycling and fatigue testing', 'Hydrogen compatibility testing', 'Leak testing (helium mass spectrometry)', 'ATEX certification support', 'ISO 22734 compliance testing'] },
              { name: 'Hydrogen System Engineering & Design', category: 'Engineering & Design', icon: 'fa-drafting-compass', caps: ['FEED and conceptual design studies', 'PFD and P&ID engineering', 'Safety and HAZOP studies', 'Hydrogen system integration', 'Equipment specifications'] },
              { name: 'Electroplating & Surface Coating', category: 'Coating & Plating', icon: 'fa-paint-roller', caps: ['Gold and platinum plating for bipolar plates', 'Titanium nitride coating', 'Anti-corrosion coating', 'Surface roughness optimization', 'Coating adhesion testing'] },
            ].map(svc => (
              <div class="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                    <i class={`fas ${svc.icon} text-primary`}></i>
                  </div>
                  <div>
                    <span class="text-xs text-gray-500">{svc.category}</span>
                    <h3 class="font-semibold text-gray-900 text-base">{svc.name}</h3>
                  </div>
                </div>
                <ul class="space-y-1.5 mb-5">
                  {svc.caps.map(cap => (
                    <li class="flex items-start gap-2 text-sm text-gray-600">
                      <i class="fas fa-check-circle text-green-500 mt-0.5"></i> {cap}
                    </li>
                  ))}
                </ul>
                <a href="/contact" class="block w-full btn-primary py-2.5 rounded-lg text-sm font-semibold text-center">
                  <i class="fas fa-paper-plane mr-2"></i>Request Service
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Service Inquiry Modal */}
      <div id="service-inquiry-modal" class="hidden fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onclick="if(event.target===this)closeServiceInquiry()">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-md">
          <div class="flex items-center justify-between p-4 border-b border-gray-100">
            <h3 id="modal-title" class="font-semibold text-gray-900">Request Service</h3>
            <button onclick="closeServiceInquiry()" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="p-4">
            <form id="service-inquiry-form" class="space-y-3" onsubmit="submitServiceInquiry(event)">
              <input type="hidden" id="modal-service-id" name="service_id" />
              <input type="hidden" name="inquiry_type" value="service" />
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-medium text-gray-700 mb-1">Name <span class="text-red-500">*</span></label>
                  <input type="text" name="name" required class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-700 mb-1">Company</label>
                  <input type="text" name="company" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Email <span class="text-red-500">*</span></label>
                <input type="email" name="email" required class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Phone</label>
                <input type="tel" name="phone" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Message <span class="text-red-500">*</span></label>
                <textarea name="message" required rows={3} class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
              </div>
              <button type="submit" class="w-full btn-accent py-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2">
                <i class="fas fa-paper-plane"></i> Send Inquiry
              </button>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>,
    { title: 'Services – H2Procure' }
  )
})

// ABOUT PAGE
app.get('/about', (c) => {
  return c.render(
    <div class="flex flex-col min-h-screen">
      <Navbar currentPath="/about" />

      <div class="bg-primary text-white py-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />
          <h1 class="font-display text-3xl font-bold">About H2Procure</h1>
          <p class="text-blue-200 mt-2">India's first dedicated B2B platform for hydrogen economy sourcing</p>
        </div>
      </div>

      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-12 flex-1">
        {/* Mission */}
        <div class="grid lg:grid-cols-2 gap-10 mb-16 items-center">
          <div>
            <span class="text-xs font-bold text-accent uppercase tracking-widest">Our Mission</span>
            <h2 class="font-display text-3xl font-bold text-gray-900 mt-2 mb-4">Accelerating India's Hydrogen Economy</h2>
            <p class="text-gray-600 leading-relaxed mb-4">India has set an ambitious target under the National Green Hydrogen Mission — 5 MMT of green hydrogen production by 2030. To achieve this, the supply chain for hydrogen components needs to be transparent, accessible, and technically rigorous.</p>
            <p class="text-gray-600 leading-relaxed mb-4">H2Procure was built as the sourcing infrastructure for this transformation. We provide a structured, technical-first platform where buyers can discover, evaluate, and procure hydrogen-related products and services efficiently.</p>
            <p class="text-gray-600 leading-relaxed">We are not a general marketplace. We are the dedicated sourcing layer for the hydrogen economy — focused on quality, technical accuracy, and India-first supply chain development.</p>
          </div>
          <div class="bg-gradient-to-br from-primary-50 to-blue-50 rounded-2xl p-8">
            <div class="grid grid-cols-2 gap-4">
              {[
                { num: '5 MMT', label: 'India\'s 2030 Green H₂ Target', icon: 'fa-bullseye' },
                { num: '₹19,744 Cr', label: 'Government Incentive Budget', icon: 'fa-rupee-sign' },
                { num: '125 GW', label: 'Renewable Energy Target', icon: 'fa-solar-panel' },
                { num: '2030', label: 'Vision Year for Green H₂', icon: 'fa-calendar' },
              ].map(s => (
                <div class="bg-white rounded-xl p-4 shadow-sm">
                  <i class={`fas ${s.icon} text-primary text-xl mb-2`}></i>
                  <div class="font-display text-xl font-bold text-primary">{s.num}</div>
                  <div class="text-xs text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* What We Do */}
        <div class="mb-16">
          <div class="text-center mb-8">
            <span class="text-xs font-bold text-accent uppercase tracking-widest">Platform Value</span>
            <h2 class="font-display text-2xl font-bold text-gray-900 mt-2">What H2Procure Does</h2>
          </div>
          <div class="grid md:grid-cols-3 gap-6">
            {[
              { icon: 'fa-search', title: 'Discovery', desc: 'Structured product catalog with technical specifications, certifications, and datasheets for all hydrogen components.' },
              { icon: 'fa-comments', title: 'Connection', desc: 'Direct inquiry routing to suppliers and manufacturers, with admin oversight for quality assurance.' },
              { icon: 'fa-chart-line', title: 'Intelligence', desc: 'Market insights, supplier information, and technical guidance to support procurement decisions.' },
            ].map(item => (
              <div class="text-center p-6 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                <div class="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <i class={`fas ${item.icon} text-primary text-2xl`}></i>
                </div>
                <h3 class="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p class="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* H2NI Initiative Section */}
        <div class="mb-16">
          {/* Subtle divider */}
          <div class="flex items-center gap-4 mb-10">
            <div class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
            <span class="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">About the Initiative</span>
            <div class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
          </div>

          <div class="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-8">
            <div class="flex flex-col md:flex-row gap-8 items-start">
              {/* Left: Logo */}
              <div class="flex-shrink-0 flex flex-col items-center md:items-start gap-3">
                <img
                  src="/images/h2ni-logo-banner.png"
                  alt="Hydrogen Network India"
                  class="object-contain"
                  style="width:323px;height:82px;"
                  loading="lazy"
                />
              </div>

              {/* Right: Content */}
              <div class="flex-1">
                <div class="mb-1">
                  <span class="text-xs font-bold text-primary uppercase tracking-widest">CREATED By</span>
                </div>
                <h2 class="font-display text-2xl font-bold text-gray-900 mb-4">
                  Hydrogen Network India
                </h2>
                <p class="text-gray-600 leading-relaxed mb-4">
                  Hydrogen Network India (H2NI) is a dedicated platform focused on building industry-ready talent and capabilities for the Indian hydrogen ecosystem under the National Green Hydrogen Mission (NGHM).
                </p>
                <p class="text-gray-600 leading-relaxed">
                  As a B2B sourcing platform, H2Procure enables structured visibility of suppliers, technologies, and capabilities, helping to streamline sourcing, improve the discovery of indigenous solutions, and facilitate stronger connections between manufacturers, EPCs, and end users.
                </p>
                <div class="mt-6 flex flex-wrap gap-3">
                  <div class="inline-flex items-center gap-2 bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 shadow-sm">
                    <i class="fas fa-leaf text-green-500 text-xs"></i>
                    National Green Hydrogen Mission
                  </div>
                  <div class="inline-flex items-center gap-2 bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 shadow-sm">
                    <i class="fas fa-users text-primary text-xs"></i>
                    Industry-Ready Talent
                  </div>
                  <div class="inline-flex items-center gap-2 bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 shadow-sm">
                    <i class="fas fa-link text-accent text-xs"></i>
                    Supply Chain Visibility
                  </div>
                </div>
                <a href="#" class="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
                  Learn more about H2NI <i class="fas fa-arrow-right text-xs"></i>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Phase Roadmap */}
        <div class="mb-16">
          <div class="text-center mb-8">
            <span class="text-xs font-bold text-accent uppercase tracking-widest">Roadmap</span>
            <h2 class="font-display text-2xl font-bold text-gray-900 mt-2">Platform Evolution</h2>
          </div>
          <div class="relative">
            <div class="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
            {[
              { phase: 'Phase 1', title: 'Discovery & Inquiry', status: 'current', desc: 'Product catalog, technical specifications, and centralized inquiry management.' },
              { phase: 'Phase 2', title: 'Supplier Accounts', status: 'upcoming', desc: 'Verified supplier dashboards, direct inquiry routing, and supplier profiles.' },
              { phase: 'Phase 3', title: 'RFQ System', status: 'future', desc: 'Multi-supplier quote requests, comparison tools, and verified supplier badges.' },
              { phase: 'Phase 4', title: 'Full Marketplace', status: 'future', desc: 'Pricing, checkout, ratings, reviews, and full transaction management.' },
            ].map((item, i) => (
              <div class="flex gap-6 mb-6 pl-6 relative">
                <div class={`absolute left-4 w-4 h-4 rounded-full flex-shrink-0 -translate-x-1/2 top-1 ${item.status === 'current' ? 'bg-primary' : item.status === 'upcoming' ? 'bg-accent' : 'bg-gray-300'}`}></div>
                <div class={`flex-1 bg-white rounded-xl border p-4 ${item.status === 'current' ? 'border-primary shadow-sm' : 'border-gray-200'}`}>
                  <div class="flex items-center gap-2 mb-1">
                    <span class={`text-xs font-bold px-2 py-0.5 rounded-full ${item.status === 'current' ? 'bg-primary text-white' : item.status === 'upcoming' ? 'bg-accent/10 text-accent' : 'bg-gray-100 text-gray-500'}`}>
                      {item.phase}
                    </span>
                    {item.status === 'current' && <span class="text-xs text-green-600 font-medium">● Live Now</span>}
                  </div>
                  <h4 class="font-semibold text-gray-900">{item.title}</h4>
                  <p class="text-sm text-gray-500 mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div class="bg-primary rounded-2xl p-8 text-center text-white">
          <h3 class="font-display text-2xl font-bold mb-3">Partner With H2Procure</h3>
          <p class="text-blue-200 mb-6">Are you a hydrogen equipment manufacturer or distributor? Get your products listed on India's fastest-growing H2 sourcing platform.</p>
          <a href="/contact" class="btn-accent px-8 py-3 rounded-xl font-semibold inline-flex items-center gap-2">
            <i class="fas fa-handshake"></i> Get in Touch
          </a>
        </div>
      </div>

      <Footer />
    </div>,
    { title: 'About H2Procure – India\'s Hydrogen Sourcing Platform' }
  )
})

// CONTACT PAGE
app.get('/contact', (c) => {
  return c.render(
    <div class="flex flex-col min-h-screen">
      <Navbar currentPath="/contact" />

      <div class="bg-primary text-white py-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
          <h1 class="font-display text-3xl font-bold">Contact Us</h1>
          <p class="text-blue-200 mt-2">Get in touch for inquiries, partnerships, or listing your products</p>
        </div>
      </div>

      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-12 flex-1 w-full">
        <div class="grid lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div class="space-y-6">
            <div class="bg-white rounded-xl border border-gray-200 p-6">
              <h3 class="font-semibold text-gray-900 mb-4">Get in Touch</h3>
              <div class="space-y-4 text-sm">
                {[
                  { icon: 'fa-envelope', title: 'Email', val: 'admin@h2network.in', link: 'mailto:admin@h2network.in' },
                  { icon: 'fa-phone', title: 'Phone', val: '+91 7982604147', link: 'tel:+917982604147' },
                  { icon: 'fa-map-marker-alt', title: 'Location', val: 'Bengaluru, Karnataka, India – 560001', link: null },
                  { icon: 'fa-clock', title: 'Working Hours', val: 'Mon–Sat: 9 AM – 6 PM IST', link: null },
                ].map(c => (
                  <div class="flex gap-3">
                    <div class="w-9 h-9 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <i class={`fas ${c.icon} text-primary text-sm`}></i>
                    </div>
                    <div>
                      <p class="text-xs text-gray-500">{c.title}</p>
                      {c.link ? <a href={c.link} class="font-medium text-gray-900 hover:text-primary transition-colors">{c.val}</a>
                        : <p class="font-medium text-gray-900">{c.val}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div class="bg-primary rounded-xl p-6 text-white">
              <h3 class="font-semibold mb-2">List Your Products</h3>
              <p class="text-blue-200 text-sm mb-4">Are you a manufacturer or distributor of hydrogen components? Get your products in front of India's hydrogen industry.</p>
              <ul class="space-y-1.5 text-sm text-blue-200 mb-4">
                <li class="flex items-center gap-2"><i class="fas fa-check text-green-400"></i>Free listing for early partners</li>
                <li class="flex items-center gap-2"><i class="fas fa-check text-green-400"></i>Technical spec hosting</li>
                <li class="flex items-center gap-2"><i class="fas fa-check text-green-400"></i>Direct inquiry routing</li>
              </ul>
              <a href="mailto:admin@h2network.in" class="btn-accent px-4 py-2 rounded-lg text-sm font-medium block text-center">
                Become a Supplier Partner
              </a>
            </div>
          </div>

          {/* General Inquiry Form */}
          <div class="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
            <h3 class="font-semibold text-gray-900 mb-1">Send us a Message</h3>
            <p class="text-sm text-gray-500 mb-5">We respond to all inquiries within 24 business hours.</p>
            
            <form id="contact-form" class="space-y-4" onsubmit="submitContactForm(event)">
              <input type="hidden" name="inquiry_type" value="general" />
              <div class="grid sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Full Name <span class="text-red-500">*</span></label>
                  <input type="text" name="name" required class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Company</label>
                  <input type="text" name="company" class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div class="grid sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Email Address <span class="text-red-500">*</span></label>
                  <input type="email" name="email" required class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input type="tel" name="phone" class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Inquiry Type</label>
                <select name="inquiry_category" class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>Product Sourcing</option>
                  <option>Service Request</option>
                  <option>Supplier Partnership</option>
                  <option>Technical Support</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Message <span class="text-red-500">*</span></label>
                <textarea name="message" required rows={5} placeholder="Describe your requirement in detail..."
                  class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
              </div>
              <button type="submit" class="btn-primary w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
                <i class="fas fa-paper-plane"></i> Send Message
              </button>
            </form>

            <div id="contact-success" class="hidden text-center py-10">
              <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i class="fas fa-check-circle text-green-500 text-3xl"></i>
              </div>
              <h3 class="font-semibold text-gray-900 mb-2">Message Sent Successfully!</h3>
              <p class="text-sm text-gray-500">Thank you for reaching out. Our team will respond within 24 business hours.</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>,
    { title: 'Contact – H2Procure' }
  )
})

// ADMIN LOGIN PAGE
app.get('/admin/login', (c) => {
  return c.render(
    <div class="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8">
        <div class="text-center mb-8">
          <div class="w-14 h-14 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
            <span class="text-white font-bold text-2xl font-display">H</span>
          </div>
          <h1 class="font-display text-2xl font-bold text-gray-900">
            <span class="text-primary">Hy</span><span class="text-accent">Procure</span>
          </h1>
          <p class="text-gray-500 text-sm mt-1">Admin Dashboard</p>
        </div>
        
        <form id="admin-login-form" onsubmit="adminLogin(event)" class="space-y-4">
          <div id="login-error" class="hidden bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm"></div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input type="text" id="login-username" required placeholder="admin"
              class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div class="relative">
              <input type="password" id="login-password" required placeholder="••••••••"
                class="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10" />
              <button type="button" onclick="togglePasswordVisibility()" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <i id="pwd-eye" class="fas fa-eye text-sm"></i>
              </button>
            </div>
          </div>
          <button type="submit" id="login-btn" class="w-full btn-primary py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
            <i class="fas fa-lock"></i> Sign In
          </button>
        </form>
        
        <p class="text-center text-xs text-gray-400 mt-6">
          H2Procure Admin Portal — Authorized Access Only
        </p>
      </div>
    </div>,
    { title: 'Admin Login – H2Procure' }
  )
})

// ADMIN DASHBOARD (SPA - served as HTML shell, data loaded via API)
app.get('/admin', (c) => {
  const token = c.req.raw.headers.get('cookie')?.match(/admin_token=([^;]+)/)?.[1]
  return c.render(
    <div class="min-h-screen bg-gray-100">
      {/* Admin Navbar */}
      <header class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div class="flex items-center justify-between px-4 h-14">
          <div class="flex items-center gap-3">
            <button onclick="toggleSidebar()" class="p-2 rounded-lg hover:bg-gray-100 text-gray-600 lg:hidden">
              <i class="fas fa-bars"></i>
            </button>
            <a href="/" class="flex items-center gap-2">
              <div class="w-7 h-7 bg-primary rounded-md flex items-center justify-center">
                <span class="text-white font-bold text-sm font-display">H</span>
              </div>
              <span class="font-display font-bold text-gray-900"><span class="text-primary">Hy</span><span class="text-accent">Procure</span> <span class="text-gray-400 font-normal text-sm">Admin</span></span>
            </a>
          </div>
          <div class="flex items-center gap-3">
            <a href="/" target="_blank" class="text-sm text-gray-500 hover:text-primary flex items-center gap-1.5">
              <i class="fas fa-external-link-alt text-xs"></i>
              <span class="hidden sm:inline">View Site</span>
            </a>
            <button onclick="adminLogout()" class="flex items-center gap-2 text-sm text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors">
              <i class="fas fa-sign-out-alt"></i>
              <span class="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div class="flex h-[calc(100vh-3.5rem)]">
        {/* Sidebar */}
        <aside id="admin-sidebar" class="w-56 bg-white border-r border-gray-200 flex-shrink-0 overflow-y-auto hidden lg:block">
          <nav class="p-3 space-y-1">
            <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 py-2">Main</p>
            {[
              { id: 'dashboard',  icon: 'fa-th-large',      label: 'Dashboard' },
              { id: 'inquiries',  icon: 'fa-inbox',          label: 'Inquiries', badge: true },
              { id: 'suppliers',  icon: 'fa-store',          label: 'Suppliers', badge: false, badgeId: 'supplier-badge' },
              { id: 'products',   icon: 'fa-boxes-stacked',  label: 'Products' },
              { id: 'categories', icon: 'fa-folder-tree',    label: 'Categories' },
              { id: 'services',   icon: 'fa-cogs',           label: 'Services' },
            ].map(item => (
              <button onclick={`switchAdminSection('${item.id}')`}
                id={`nav-${item.id}`}
                class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary transition-colors admin-nav-item">
                <i class={`fas ${item.icon} w-4 text-center`}></i>
                {item.label}
                {item.badge && <span id="nav-badge" class="hidden ml-auto bg-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center"></span>}
                {item.badgeId && <span id={item.badgeId} class="hidden ml-auto bg-green-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center"></span>}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main class="flex-1 overflow-y-auto p-4 sm:p-6">
          <div id="admin-loading" class="flex items-center justify-center h-64">
            <div class="text-center">
              <div class="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p class="text-gray-500 text-sm">Loading...</p>
            </div>
          </div>

          {/* Dashboard Section */}
          <section id="section-dashboard" class="hidden">
            <div class="flex items-center justify-between mb-6">
              <h1 class="font-display text-2xl font-bold text-gray-900">Dashboard</h1>
              <span id="admin-date" class="text-sm text-gray-500"></span>
            </div>
            <div id="stats-grid" class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"></div>
            <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div class="flex items-center justify-between p-4 border-b border-gray-100">
                <h2 class="font-semibold text-gray-900">Recent Inquiries</h2>
                <button onclick="switchAdminSection('inquiries')" class="text-sm text-primary hover:underline">View All</button>
              </div>
              <div id="recent-inquiries-list" class="divide-y divide-gray-100"></div>
            </div>
          </section>

          {/* Inquiries Section */}
          <section id="section-inquiries" class="hidden">
            <div class="flex items-center justify-between mb-6">
              <h1 class="font-display text-2xl font-bold text-gray-900">Inquiries</h1>
              <div class="flex gap-2">
                <select id="inquiry-filter-status" onchange="loadInquiries()" class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="">All Status</option>
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="closed">Closed</option>
                </select>
                <button onclick="exportInquiries()" class="btn-outline px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <i class="fas fa-download"></i> Export CSV
                </button>
              </div>
            </div>
            <div id="inquiries-list" class="space-y-3"></div>
          </section>

          {/* Products Section */}
          <section id="section-products" class="hidden">
            <div class="flex items-center justify-between mb-6">
              <h1 class="font-display text-2xl font-bold text-gray-900">Products</h1>
              <button onclick="openProductModal()" class="btn-primary px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-plus"></i> Add Product
              </button>
            </div>
            <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div class="p-4 border-b border-gray-100 flex gap-3">
                <input type="text" id="product-admin-search" placeholder="Search products..." 
                  class="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  oninput="debounce(loadAdminProducts, 300)()" />
                <select id="product-admin-status" onchange="loadAdminProducts()" class="border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div id="products-table" class="overflow-x-auto"></div>
            </div>
          </section>

          {/* Categories Section */}
          <section id="section-categories" class="hidden">
            <div class="flex items-center justify-between mb-6">
              <h1 class="font-display text-2xl font-bold text-gray-900">Categories</h1>
              <button onclick="openCategoryModal()" class="btn-primary px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-plus"></i> Add Category
              </button>
            </div>
            <div id="categories-list" class="bg-white rounded-xl border border-gray-200 overflow-hidden"></div>
          </section>

          {/* Services Section */}
          <section id="section-services" class="hidden">
            <div class="flex items-center justify-between mb-6">
              <h1 class="font-display text-2xl font-bold text-gray-900">Services</h1>
              <button onclick="openServiceModal()" class="btn-primary px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-plus"></i> Add Service
              </button>
            </div>
            <div id="services-admin-list" class="grid grid-cols-1 lg:grid-cols-2 gap-4"></div>
          </section>

          {/* Supplier Signups Section */}
          <section id="section-suppliers" class="hidden">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h1 class="font-display text-2xl font-bold text-gray-900">Supplier Applications</h1>
                <p class="text-sm text-gray-500 mt-0.5">Companies that have applied to list their products on H2Procure</p>
              </div>
              <div class="flex items-center gap-2">
                <select id="supplier-filter-status" onchange="loadSupplierSignups()" class="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="">All Status</option>
                  <option value="new">New</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
            <div id="suppliers-list" class="space-y-3"></div>
          </section>
        </main>
      </div>

      {/* Product Modal */}
      <div id="product-modal" class="hidden fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl my-8">
          <div class="flex items-center justify-between p-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-xl">
            <h3 id="product-modal-title" class="font-semibold text-gray-900">Add Product</h3>
            <button onclick="closeProductModal()" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"><i class="fas fa-times text-gray-500"></i></button>
          </div>
          <div class="p-4">
            <form id="product-form" onsubmit="saveProduct(event)" class="space-y-4">
              <input type="hidden" id="product-id" />
              <div class="grid sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                  <input type="text" id="p-name" required class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select id="p-category" required class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="">Select Category</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Subcategory</label>
                  <select id="p-subcategory" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="">None</option>
                  </select>
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
                  <input type="text" id="p-short-desc" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
                  <textarea id="p-description" rows={4} class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-1">Specifications (JSON)</label>
                  <textarea id="p-specs" rows={5} placeholder='{"material":"SS316L","pressure_rating":"100 bar"}'
                    class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">PDF/Datasheet URL</label>
                  <input type="text" id="p-pdf" placeholder="/pdfs/brochure.pdf or https://..." class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                {/* ── Multi-Image Manager ── */}
                <div class="sm:col-span-2">
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Product Images
                    <span class="ml-1.5 text-xs font-normal text-gray-400">(add multiple — first image is the cover)</span>
                  </label>

                  {/* Existing image chips */}
                  <div id="image-list" class="flex flex-col gap-2 mb-3"></div>

                  {/* Add-image row */}
                  <div class="flex gap-2">
                    <input
                      type="text"
                      id="p-image-input"
                      placeholder="/images/product-photo.jpg or https://..."
                      class="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      onkeydown="if(event.key==='Enter'){event.preventDefault();addImageUrl();}"
                    />
                    <button type="button" onclick="addImageUrl()"
                      class="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 flex-shrink-0">
                      <i class="fas fa-plus text-xs"></i> Add
                    </button>
                  </div>
                  <p class="text-xs text-gray-400 mt-1.5">
                    <i class="fas fa-info-circle mr-1"></i>
                    Drag rows to reorder · First row = cover image shown in listings
                  </p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select id="p-status" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div class="flex items-center gap-3 pt-6">
                  <input type="checkbox" id="p-featured" class="w-4 h-4 text-primary rounded" />
                  <label for="p-featured" class="text-sm font-medium text-gray-700">Featured Product</label>
                </div>
              </div>
              <div class="flex gap-3 pt-2">
                <button type="button" onclick="closeProductModal()" class="flex-1 border border-gray-300 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" class="flex-1 btn-primary py-2.5 rounded-lg text-sm font-semibold">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Category Modal */}
      <div id="category-modal" class="hidden fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-md">
          <div class="flex items-center justify-between p-4 border-b border-gray-100">
            <h3 id="category-modal-title" class="font-semibold text-gray-900">Add Category</h3>
            <button onclick="closeCategoryModal()" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"><i class="fas fa-times text-gray-500"></i></button>
          </div>
          <div class="p-4">
            <form id="category-form" onsubmit="saveCategory(event)" class="space-y-3">
              <input type="hidden" id="cat-id" />
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Category Name *</label>
                <input type="text" id="cat-name" required class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Parent Category (leave empty for top-level)</label>
                <select id="cat-parent" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="">Top Level Category</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Icon (Font Awesome class)</label>
                <input type="text" id="cat-icon" placeholder="fa-atom" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea id="cat-description" rows={2} class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                <input type="number" id="cat-sort" value="0" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div class="flex gap-3 pt-2">
                <button type="button" onclick="closeCategoryModal()" class="flex-1 border border-gray-300 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" class="flex-1 btn-primary py-2.5 rounded-lg text-sm font-semibold">Save</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Service Modal */}
      <div id="service-modal" class="hidden fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-xl my-8">
          <div class="flex items-center justify-between p-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-xl">
            <h3 id="service-modal-title" class="font-semibold text-gray-900">Add Service</h3>
            <button onclick="closeServiceModal()" class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"><i class="fas fa-times text-gray-500"></i></button>
          </div>
          <div class="p-4">
            <form id="service-form" onsubmit="saveService(event)" class="space-y-4">
              <input type="hidden" id="svc-id" />
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Service Name *</label>
                <input type="text" id="svc-name" required class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                <select id="svc-category" required class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>Manufacturing Services</option>
                  <option>Testing & Certification</option>
                  <option>Engineering & Design</option>
                  <option>Coating & Plating</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
                <input type="text" id="svc-short-desc" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
                <textarea id="svc-description" rows={3} class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Capabilities (one per line)</label>
                <textarea id="svc-capabilities" rows={5} placeholder="MEA fabrication&#10;Bipolar plate manufacturing&#10;Stack assembly" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select id="svc-status" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div class="flex gap-3">
                <button type="button" onclick="closeServiceModal()" class="flex-1 border border-gray-300 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" class="flex-1 btn-primary py-2.5 rounded-lg text-sm font-semibold">Save</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>,
    { title: 'Admin Dashboard – H2Procure' }
  )
})

// Service detail page
app.get('/services/:slug', async (c) => {
  const slug = c.req.param('slug')
  let service: any = null

  try {
    service = await c.env.DB.prepare(`SELECT * FROM services WHERE slug = ? AND status = 'active'`).bind(slug).first()
  } catch (e) {}

  if (!service) {
    return c.redirect('/services')
  }

  const caps = (() => { try { return JSON.parse(service.capabilities || '[]') } catch { return [] } })()

  return c.render(
    <div class="flex flex-col min-h-screen">
      <Navbar currentPath="/services" />
      <div class="bg-primary text-white py-10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Services', href: '/services' }, { label: service.name }]} />
          <h1 class="font-display text-3xl font-bold">{service.name}</h1>
          <p class="text-blue-200 mt-1 text-sm">{service.category}</p>
        </div>
      </div>
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex-1 w-full">
        <div class="grid lg:grid-cols-3 gap-8">
          <div class="lg:col-span-2">
            <div class="bg-white rounded-xl border border-gray-200 p-6 mb-6">
              <h2 class="font-semibold text-gray-900 mb-3">About This Service</h2>
              <p class="text-gray-600 leading-relaxed">{service.description}</p>
            </div>
            {caps.length > 0 && (
              <div class="bg-white rounded-xl border border-gray-200 p-6">
                <h2 class="font-semibold text-gray-900 mb-4">Capabilities</h2>
                <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {caps.map((cap: string) => (
                    <li class="flex items-start gap-2 text-sm text-gray-700">
                      <i class="fas fa-check-circle text-green-500 mt-0.5 flex-shrink-0"></i> {cap}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div>
            <InquiryForm serviceId={service.id} serviceName={service.name} inquiryType="service" />
          </div>
        </div>
      </div>
      <Footer />
    </div>,
    { title: `${service.name} – H2Procure` }
  )
})

export default app
