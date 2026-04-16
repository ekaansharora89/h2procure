// Shared layout components for H2Procure

export const Navbar = ({ currentPath = '/' }: { currentPath?: string }) => (
  <header class="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
    <div class="max-w-7xl mx-auto px-4 sm:px-6">
      {/* Top bar */}
      <div class="hidden md:flex justify-between items-center py-1.5 border-b border-gray-100 text-xs text-gray-500">
        <span><i class="fas fa-map-marker-alt mr-1 text-accent"></i>India's Hydrogen Sourcing Platform</span>
        <div class="flex gap-4">
          <a href="mailto:admin@h2network.in" class="hover:text-primary transition-colors"><i class="fas fa-envelope mr-1"></i>admin@h2network.in</a>
          <a href="tel:+917982604147" class="hover:text-primary transition-colors"><i class="fas fa-phone mr-1"></i>+91 7982604147</a>
        </div>
      </div>
      {/* Main nav */}
      <div class="flex items-center justify-between h-16">
        {/* Logo */}
        <a href="/" class="flex items-center gap-2 group">
          <div class="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-lg font-display">H</span>
          </div>
          <div>
            <span class="font-display font-bold text-xl text-primary">H2</span>
            <span class="font-display font-bold text-xl text-accent">Procure</span>
            <div class="text-[10px] text-gray-400 leading-none -mt-0.5 hidden sm:block">Hydrogen Sourcing Platform</div>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav class="hidden md:flex items-center gap-1">
          <a href="/" class={`nav-link px-3 py-2 text-sm font-medium rounded-md hover:bg-primary-50 ${currentPath === '/' ? 'active text-accent' : 'text-gray-700'}`}>Home</a>
          
          <div class="relative group dropdown">
            <button class={`nav-link flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-md hover:bg-primary-50 ${currentPath.startsWith('/products') ? 'active text-accent' : 'text-gray-700'}`}>
              Products <i class="fas fa-chevron-down text-[10px]"></i>
            </button>
            <div class="dropdown-menu bg-white shadow-xl rounded-lg border border-gray-100 w-72 py-2">
              <a href="/products" class="block px-4 py-2.5 hover:bg-primary-50 text-sm font-medium text-gray-800 hover:text-primary">
                <i class="fas fa-th-large mr-2 text-primary w-4"></i>All Products
              </a>
              <hr class="my-1 border-gray-100"/>
              <a href="/products?category=electrolyzers-fuel-cells" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-bolt mr-2 text-primary w-4"></i>Electrolyzers & Fuel Cells</a>
              <a href="/products?category=storage-systems" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-database mr-2 text-primary w-4"></i>Storage Systems</a>
              <a href="/products?category=sensors-instrumentation" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-gauge-high mr-2 text-primary w-4"></i>Sensors & Instrumentation</a>
              <a href="/products?category=valves-fittings" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-wrench mr-2 text-primary w-4"></i>Valves & Fittings</a>
              <a href="/products?category=balance-of-plant" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-sitemap mr-2 text-primary w-4"></i>Balance of Plant</a>
              <a href="/products?category=membranes-materials" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-layer-group mr-2 text-primary w-4"></i>Membranes & Materials</a>
            </div>
          </div>

          <div class="relative group dropdown">
            <button class={`nav-link flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-md hover:bg-primary-50 ${currentPath.startsWith('/services') ? 'active text-accent' : 'text-gray-700'}`}>
              Services <i class="fas fa-chevron-down text-[10px]"></i>
            </button>
            <div class="dropdown-menu bg-white shadow-xl rounded-lg border border-gray-100 w-64 py-2">
              <a href="/services" class="block px-4 py-2.5 hover:bg-primary-50 text-sm font-medium text-gray-800 hover:text-primary"><i class="fas fa-cogs mr-2 text-primary w-4"></i>All Services</a>
              <hr class="my-1 border-gray-100"/>
              <a href="/services#manufacturing" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-industry mr-2 text-primary w-4"></i>Manufacturing</a>
              <a href="/services#testing" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-flask mr-2 text-primary w-4"></i>Testing & Certification</a>
              <a href="/services#engineering" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-drafting-compass mr-2 text-primary w-4"></i>Engineering & Design</a>
              <a href="/services#coating" class="block px-4 py-2 hover:bg-primary-50 text-sm text-gray-700 hover:text-primary"><i class="fas fa-paint-roller mr-2 text-primary w-4"></i>Coating & Plating</a>
            </div>
          </div>

          <a href="/about" class={`nav-link px-3 py-2 text-sm font-medium rounded-md hover:bg-primary-50 ${currentPath === '/about' ? 'active text-accent' : 'text-gray-700'}`}>About</a>
          <a href="/contact" class={`nav-link px-3 py-2 text-sm font-medium rounded-md hover:bg-primary-50 ${currentPath === '/contact' ? 'active text-accent' : 'text-gray-700'}`}>Contact</a>
        </nav>

        {/* CTA + Mobile Menu */}
        <div class="flex items-center gap-2">
          <a href="/contact" class="hidden sm:inline-flex btn-accent px-4 py-2 rounded-lg text-sm font-semibold items-center gap-2">
            <i class="fas fa-paper-plane"></i>
            <span class="hidden lg:inline">Get Quote</span>
          </a>
          <button id="mobile-menu-btn" class="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100" onclick="toggleMobileMenu()">
            <i class="fas fa-bars text-xl"></i>
          </button>
        </div>
      </div>
    </div>

    {/* Mobile Menu */}
    <div id="mobile-menu" class="hidden md:hidden border-t border-gray-100 bg-white">
      <div class="px-4 py-3 space-y-1">
        <a href="/" class="block py-2.5 px-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary">Home</a>
        <a href="/products" class="block py-2.5 px-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary">Products</a>
        <a href="/services" class="block py-2.5 px-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary">Services</a>
        <a href="/about" class="block py-2.5 px-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary">About</a>
        <a href="/contact" class="block py-2.5 px-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary">Contact</a>
        <a href="/contact" class="block w-full text-center mt-2 btn-accent py-2.5 px-4 rounded-lg text-sm font-semibold">Get a Quote</a>
      </div>
    </div>
  </header>
)

export const Footer = () => (
  <footer class="bg-gray-900 text-gray-300 mt-auto">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand */}
        <div class="lg:col-span-1">
          <div class="flex items-center gap-2 mb-4">
            <div class="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-lg font-display">H</span>
            </div>
            <div>
              <span class="font-display font-bold text-xl text-white">H2</span>
              <span class="font-display font-bold text-xl text-accent">Procure</span>
            </div>
          </div>
          <p class="text-sm text-gray-400 leading-relaxed mb-4">India's first dedicated B2B sourcing platform for the hydrogen economy. Connecting buyers and suppliers across the entire hydrogen value chain.</p>
          <div class="flex gap-3">
            <a href="#" class="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all"><i class="fab fa-linkedin-in text-sm"></i></a>
            <a href="#" class="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all"><i class="fab fa-twitter text-sm"></i></a>
            <a href="#" class="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all"><i class="fab fa-youtube text-sm"></i></a>
          </div>
        </div>

        {/* Products */}
        <div>
          <h4 class="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Products</h4>
          <ul class="space-y-2 text-sm">
            <li><a href="/products?category=electrolyzers-fuel-cells" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Electrolyzers & Fuel Cells</a></li>
            <li><a href="/products?category=storage-systems" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Storage Systems</a></li>
            <li><a href="/products?category=sensors-instrumentation" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Sensors & Instrumentation</a></li>
            <li><a href="/products?category=valves-fittings" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Valves & Fittings</a></li>
            <li><a href="/products?category=balance-of-plant" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Balance of Plant</a></li>
            <li><a href="/products?category=membranes-materials" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Membranes & Materials</a></li>
          </ul>
        </div>

        {/* Services */}
        <div>
          <h4 class="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Services</h4>
          <ul class="space-y-2 text-sm">
            <li><a href="/services" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Manufacturing Services</a></li>
            <li><a href="/services" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Testing & Certification</a></li>
            <li><a href="/services" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Engineering & Design</a></li>
            <li><a href="/services" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Coating & Plating</a></li>
          </ul>
          <h4 class="font-semibold text-white mt-6 mb-4 text-sm uppercase tracking-wider">Company</h4>
          <ul class="space-y-2 text-sm">
            <li><a href="/about" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">About H2Procure</a></li>
            <li><a href="/contact" class="hover:text-white hover:translate-x-1 inline-block transition-all text-gray-400">Contact Us</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 class="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Get in Touch</h4>
          <div class="space-y-3 text-sm text-gray-400">
            <div class="flex gap-3"><i class="fas fa-envelope mt-0.5 text-accent w-4"></i><div><a href="mailto:admin@h2network.in" class="hover:text-white transition-colors">admin@h2network.in</a></div></div>
            <div class="flex gap-3"><i class="fas fa-phone mt-0.5 text-accent w-4"></i><div>+91 7982604147</div></div>
            <div class="flex gap-3"><i class="fas fa-map-marker-alt mt-0.5 text-accent w-4"></i><div>Bengaluru, Karnataka<br/>India – 560001</div></div>
          </div>
          <div class="mt-6 p-3 bg-gray-800 rounded-lg border border-gray-700">
            <p class="text-xs text-gray-400 mb-2">Subscribe for hydrogen industry updates</p>
            <form class="flex gap-2" onsubmit="return false;">
              <input type="email" placeholder="your@email.com" class="flex-1 bg-gray-700 border border-gray-600 rounded px-2 py-1.5 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-primary" />
              <button class="btn-primary px-3 py-1.5 rounded text-xs font-medium">→</button>
            </form>
          </div>
        </div>
      </div>

      {/* H2NI Initiative Strip */}
      <div class="mt-10 pt-8 border-t border-gray-800">
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
          <div class="flex items-center gap-3 bg-gray-800/60 border border-gray-700 rounded-xl px-5 py-3">
            <img
              src="/images/h2ni-logo-icon.png"
              alt="Hydrogen Network India"
              class="h-8 w-auto object-contain opacity-85"
              loading="lazy"
            />
            <div class="border-l border-gray-600 pl-3">
              <p class="text-[10px] text-gray-500 uppercase tracking-widest font-semibold leading-none mb-0.5">An Initiative by</p>
              <a href="#" class="text-sm font-semibold text-gray-300 hover:text-white transition-colors leading-none">
                Hydrogen Network India (H2NI)
              </a>
            </div>
          </div>
        </div>
        <div class="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© 2025 H2Procure. All rights reserved. India's Hydrogen Sourcing Platform.</p>
          <div class="flex gap-4">
            <a href="#" class="hover:text-gray-300 transition-colors">Privacy Policy</a>
            <a href="#" class="hover:text-gray-300 transition-colors">Terms of Use</a>
          </div>
        </div>
      </div>
    </div>
  </footer>
)

export const InquiryForm = ({ productId, productName, serviceId, serviceName, inquiryType = 'product' }: {
  productId?: number; productName?: string; serviceId?: number; serviceName?: string; inquiryType?: string
}) => (
  <div class="bg-white border border-gray-200 rounded-xl shadow-md p-6">
    <div class="flex items-center gap-2 mb-5">
      <div class="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
        <i class="fas fa-paper-plane text-white text-sm"></i>
      </div>
      <div>
        <h3 class="font-semibold text-gray-900 text-base">Submit Inquiry</h3>
        <p class="text-xs text-gray-500">Get pricing & availability</p>
      </div>
    </div>

    <form id="inquiry-form" class="space-y-3" onsubmit="submitInquiry(event)">
      <input type="hidden" name="inquiry_type" value={inquiryType} />
      {productId && <input type="hidden" name="product_id" value={String(productId)} />}
      {serviceId && <input type="hidden" name="service_id" value={String(serviceId)} />}
      
      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Full Name <span class="text-red-500">*</span></label>
        <input type="text" name="name" required placeholder="John Smith" 
          class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" />
      </div>

      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Company</label>
        <input type="text" name="company" placeholder="ABC Engineering Ltd." 
          class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" />
      </div>

      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Email <span class="text-red-500">*</span></label>
        <input type="email" name="email" required placeholder="john@company.com" 
          class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" />
      </div>

      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Phone Number</label>
        <input type="tel" name="phone" placeholder="+91 98765 43210" 
          class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" />
      </div>

      <div>
        <label class="block text-xs font-medium text-gray-700 mb-1">Message <span class="text-red-500">*</span></label>
        <textarea name="message" required rows={4} 
          placeholder={productName ? `I'm interested in ${productName}. Please share pricing, availability, and lead time.` : 'Describe your requirement...'}
          class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
        ></textarea>
      </div>

      <button type="submit" id="inquiry-submit-btn"
        class="w-full btn-accent py-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2">
        <i class="fas fa-paper-plane"></i>
        Send Inquiry
      </button>
      
      <p class="text-[11px] text-gray-400 text-center">
        <i class="fas fa-lock mr-1"></i>Your information is secure and will not be shared.
      </p>
    </form>

    <div id="inquiry-success" class="hidden text-center py-6">
      <div class="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <i class="fas fa-check-circle text-green-500 text-2xl"></i>
      </div>
      <h4 class="font-semibold text-gray-900 mb-1">Inquiry Submitted!</h4>
      <p class="text-sm text-gray-500">We'll get back to you within 24 hours.</p>
    </div>
  </div>
)

export const Breadcrumb = ({ items }: { items: { label: string; href?: string }[] }) => (
  <nav class="flex items-center gap-2 text-sm text-gray-500 mb-6">
    {items.map((item, i) => (
      <>
        {i > 0 && <i class="fas fa-chevron-right text-xs text-gray-300"></i>}
        {item.href && i < items.length - 1 
          ? <a href={item.href} class="hover:text-primary transition-colors">{item.label}</a>
          : <span class="text-gray-800 font-medium">{item.label}</span>
        }
      </>
    ))}
  </nav>
)

export const ProductCard = ({ product }: { product: any }) => {
  const images = (() => { try { return JSON.parse(product.image_urls || '[]') } catch { return [] } })()
  const img = images[0] || null

  return (
    <div class="product-card bg-white border border-gray-200 rounded-xl overflow-hidden group">
      <a href={`/products/${product.slug}`} class="block">
        <div class="aspect-[4/3] bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center overflow-hidden relative">
          {img ? (
            <img src={img} alt={product.name} class="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300" 
              onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'" />
          ) : null}
          <div class={`absolute inset-0 flex items-center justify-center ${img ? 'hidden' : 'flex'}`}>
            <i class="fas fa-atom text-5xl text-primary-200"></i>
          </div>
          {product.featured ? (
            <span class="absolute top-2 left-2 bg-accent text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Featured</span>
          ) : null}
        </div>
        <div class="p-4">
          <div class="flex items-center gap-2 mb-2">
            <span class="inline-flex items-center bg-primary-50 text-primary text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {product.category_name || 'Product'}
            </span>
          </div>
          <h3 class="font-semibold text-gray-900 text-sm leading-snug mb-1.5 group-hover:text-primary transition-colors line-clamp-2">{product.name}</h3>
          <p class="text-xs text-gray-500 line-clamp-2 leading-relaxed">{product.short_description}</p>
        </div>
      </a>
      <div class="px-4 pb-4 flex gap-2">
        <a href={`/products/${product.slug}`} class="flex-1 btn-primary py-2 rounded-lg text-xs font-semibold text-center">View Details</a>
        <a href={`/products/${product.slug}#inquiry`} class="btn-outline py-2 px-3 rounded-lg text-xs font-semibold">
          <i class="fas fa-paper-plane"></i>
        </a>
      </div>
    </div>
  )
}
