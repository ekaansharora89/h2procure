// HyProcure Frontend Application JavaScript

// ============================================================
// GLOBAL UTILITIES
// ============================================================
function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.toggle('hidden');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const colors = { success: 'bg-green-600', error: 'bg-red-600', info: 'bg-primary' };
  toast.className = `toast px-4 py-3 rounded-xl text-white text-sm font-medium shadow-lg flex items-center gap-3 max-w-sm ${colors[type] || 'bg-gray-800'}`;
  const icon = type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
  toast.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3500);
}

function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ============================================================
// PRODUCT INQUIRY FORM
// ============================================================
async function submitInquiry(event) {
  event.preventDefault();
  const form = document.getElementById('inquiry-form');
  const btn = document.getElementById('inquiry-submit-btn');
  if (!form) return;

  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = v; });

  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;

  try {
    const res = await axios.post('/api/inquiries', data);
    form.classList.add('hidden');
    document.getElementById('inquiry-success').classList.remove('hidden');
    showToast('Inquiry submitted successfully!', 'success');
  } catch (err) {
    const msg = err.response?.data?.error || 'Failed to submit. Please try again.';
    showToast(msg, 'error');
    btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Inquiry';
    btn.disabled = false;
  }
}

// ============================================================
// CONTACT FORM
// ============================================================
async function submitContactForm(event) {
  event.preventDefault();
  const form = document.getElementById('contact-form');
  const btn = form?.querySelector('button[type="submit"]');
  if (!form) return;

  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = v; });

  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;

  try {
    await axios.post('/api/inquiries', data);
    form.classList.add('hidden');
    document.getElementById('contact-success').classList.remove('hidden');
    showToast('Message sent!', 'success');
  } catch (err) {
    showToast('Failed to send message. Please try again.', 'error');
    btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    btn.disabled = false;
  }
}

// ============================================================
// SERVICE INQUIRY MODAL
// ============================================================
function openServiceInquiry(serviceId, serviceName) {
  document.getElementById('modal-service-id').value = serviceId;
  document.getElementById('modal-title').textContent = `Request: ${serviceName}`;
  const msgEl = document.querySelector('#service-inquiry-form textarea[name="message"]');
  if (msgEl) msgEl.placeholder = `Please describe your requirements for ${serviceName}...`;
  document.getElementById('service-inquiry-modal').classList.remove('hidden');
}

function closeServiceInquiry() {
  document.getElementById('service-inquiry-modal').classList.add('hidden');
}

async function submitServiceInquiry(event) {
  event.preventDefault();
  const form = document.getElementById('service-inquiry-form');
  const btn = form?.querySelector('button[type="submit"]');
  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = v; });

  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;

  try {
    await axios.post('/api/inquiries', data);
    closeServiceInquiry();
    showToast('Service inquiry submitted!', 'success');
    form.reset();
  } catch (err) {
    showToast('Failed to submit. Please try again.', 'error');
  } finally {
    btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Inquiry';
    btn.disabled = false;
  }
}

// ============================================================
// PASSWORD VISIBILITY TOGGLE (Login)
// ============================================================
function togglePasswordVisibility() {
  const input = document.getElementById('login-password');
  const icon = document.getElementById('pwd-eye');
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fas fa-eye-slash text-sm';
  } else {
    input.type = 'password';
    icon.className = 'fas fa-eye text-sm';
  }
}

// ============================================================
// ADMIN AUTHENTICATION
// ============================================================
const ADMIN_TOKEN_KEY = 'hyprocure_admin_token';

function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || 
    document.cookie.match(/admin_token=([^;]+)/)?.[1] || '';
}

function setAdminToken(token) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  document.cookie = `admin_token=${token}; path=/; max-age=86400; SameSite=Strict`;
}

function clearAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  document.cookie = 'admin_token=; path=/; max-age=0';
}

async function adminLogin(event) {
  event.preventDefault();
  const btn = document.getElementById('login-btn');
  const errEl = document.getElementById('login-error');
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;

  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
  btn.disabled = true;
  errEl.classList.add('hidden');

  try {
    const res = await axios.post('/api/admin/login', { username, password });
    setAdminToken(res.data.token);
    window.location.href = '/admin';
  } catch (err) {
    errEl.textContent = err.response?.data?.error || 'Invalid credentials';
    errEl.classList.remove('hidden');
    btn.innerHTML = '<i class="fas fa-lock"></i> Sign In';
    btn.disabled = false;
  }
}

async function adminLogout() {
  const token = getAdminToken();
  if (token) {
    try { await axios.post('/api/admin/logout', {}, { headers: { 'X-Admin-Token': token } }); } catch {}
  }
  clearAdminToken();
  window.location.href = '/admin/login';
}

// ============================================================
// ADMIN DASHBOARD
// ============================================================
let currentSection = 'dashboard';
let adminCategories = [];

function adminAPI(method, path, data) {
  const token = getAdminToken();
  return axios({
    method,
    url: `/api/admin${path}`,
    data,
    headers: { 'X-Admin-Token': token, 'Content-Type': 'application/json' }
  });
}

async function initAdmin() {
  const token = getAdminToken();
  if (!token) {
    window.location.href = '/admin/login';
    return;
  }

  try {
    await adminAPI('GET', '/verify');
  } catch {
    clearAdminToken();
    window.location.href = '/admin/login';
    return;
  }

  // Set date
  const dateEl = document.getElementById('admin-date');
  if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Load categories for dropdowns
  await loadAdminCategoriesData();

  switchAdminSection('dashboard');
}

async function loadAdminCategoriesData() {
  try {
    const res = await adminAPI('GET', '/categories');
    adminCategories = res.data.categories || [];
  } catch {}
}

function switchAdminSection(section) {
  currentSection = section;

  // Update nav
  document.querySelectorAll('.admin-nav-item').forEach(el => {
    el.classList.remove('bg-primary-50', 'text-primary', 'font-semibold');
  });
  const navEl = document.getElementById(`nav-${section}`);
  if (navEl) navEl.classList.add('bg-primary-50', 'text-primary', 'font-semibold');

  // Hide all sections
  ['dashboard', 'inquiries', 'products', 'categories', 'services', 'suppliers'].forEach(s => {
    const el = document.getElementById(`section-${s}`);
    if (el) el.classList.add('hidden');
  });

  // Show target
  const target = document.getElementById(`section-${section}`);
  if (target) target.classList.remove('hidden');

  // Hide loading
  const loading = document.getElementById('admin-loading');
  if (loading) loading.classList.add('hidden');

  // Load data
  if (section === 'dashboard') loadDashboard();
  else if (section === 'inquiries') loadInquiries();
  else if (section === 'products') loadAdminProducts();
  else if (section === 'categories') loadAdminCategories();
  else if (section === 'services')    loadAdminServices();
  else if (section === 'suppliers')   loadSupplierSignups();
}

function toggleSidebar() {
  const sidebar = document.getElementById('admin-sidebar');
  if (sidebar) sidebar.classList.toggle('hidden');
}

async function loadDashboard() {
  try {
    const res = await adminAPI('GET', '/stats');
    const { stats, recent_inquiries } = res.data;

    // Also fetch supplier count for dashboard card
    let supplierNew = 0;
    try {
      const ssRes = await adminAPI('GET', '/supplier-signups');
      supplierNew = ssRes.data.new_count || 0;
      const sBadge = document.getElementById('supplier-badge');
      if (sBadge && supplierNew > 0) { sBadge.textContent = supplierNew; sBadge.classList.remove('hidden'); }
    } catch {}

    const statsGrid = document.getElementById('stats-grid');
    if (statsGrid) {
      statsGrid.innerHTML = [
        { icon: 'fa-boxes-stacked', label: 'Total Products',     value: stats.products,     color: 'bg-primary' },
        { icon: 'fa-inbox',        label: 'Total Inquiries',     value: stats.inquiries,    color: 'bg-accent' },
        { icon: 'fa-bell',         label: 'New Inquiries',       value: stats.new_inquiries,color: 'bg-green-600' },
        { icon: 'fa-store',        label: 'Supplier Applicants', value: supplierNew,        color: 'bg-orange-500' },
      ].map(s => `
        <div class="bg-white rounded-xl border border-gray-200 p-5">
          <div class="flex items-center justify-between mb-3">
            <div class="w-10 h-10 ${s.color} rounded-xl flex items-center justify-center">
              <i class="fas ${s.icon} text-white"></i>
            </div>
          </div>
          <div class="font-display text-3xl font-bold text-gray-900">${s.value}</div>
          <div class="text-sm text-gray-500 mt-1">${s.label}</div>
        </div>
      `).join('');

      // Update badge
      const badge = document.getElementById('nav-badge');
      if (badge && stats.new_inquiries > 0) {
        badge.textContent = stats.new_inquiries;
        badge.classList.remove('hidden');
      }
    }

    const recentList = document.getElementById('recent-inquiries-list');
    if (recentList && recent_inquiries.length > 0) {
      recentList.innerHTML = recent_inquiries.map(inq => `
        <div class="p-4 flex items-center gap-4">
          <div class="w-9 h-9 ${inq.status === 'new' ? 'bg-accent' : 'bg-gray-100'} rounded-lg flex items-center justify-center flex-shrink-0">
            <i class="fas fa-inbox ${inq.status === 'new' ? 'text-white' : 'text-gray-500'} text-sm"></i>
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-medium text-gray-900 text-sm truncate">${inq.name} ${inq.company ? '— ' + inq.company : ''}</p>
            <p class="text-xs text-gray-500 truncate">${inq.product_name ? 'Re: ' + inq.product_name : inq.inquiry_type + ' inquiry'} · ${formatDate(inq.created_at)}</p>
          </div>
          <span class="text-xs font-medium px-2 py-1 rounded-full flex-shrink-0 ${inq.status === 'new' ? 'bg-accent/10 text-accent' : 'bg-gray-100 text-gray-600'}">${inq.status}</span>
        </div>
      `).join('');
    } else if (recentList) {
      recentList.innerHTML = '<div class="p-8 text-center text-gray-400 text-sm">No inquiries yet</div>';
    }
  } catch (e) {
    console.error('Dashboard load error:', e);
  }
}

async function loadInquiries() {
  const status = document.getElementById('inquiry-filter-status')?.value || '';
  try {
    const res = await adminAPI('GET', `/inquiries?status=${status}&limit=100`);
    const list = document.getElementById('inquiries-list');
    if (!list) return;

    if (!res.data.inquiries.length) {
      list.innerHTML = '<div class="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">No inquiries found</div>';
      return;
    }

    list.innerHTML = res.data.inquiries.map(inq => `
      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div class="p-4">
          <div class="flex items-start justify-between gap-4 mb-3">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-semibold text-gray-900">${inq.name}</span>
                ${inq.company ? `<span class="text-gray-500 text-sm">· ${inq.company}</span>` : ''}
                <span class="text-xs font-medium px-2 py-0.5 rounded-full ${inq.status === 'new' ? 'bg-accent/10 text-accent' : inq.status === 'replied' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}">${inq.status}</span>
                <span class="text-xs text-gray-400">${formatDate(inq.created_at)}</span>
              </div>
              <div class="flex items-center gap-3 mt-1">
                <a href="mailto:${inq.email}" class="text-sm text-primary hover:underline flex items-center gap-1">
                  <i class="fas fa-envelope text-xs"></i>${inq.email}
                </a>
                ${inq.phone ? `<span class="text-sm text-gray-600 flex items-center gap-1"><i class="fas fa-phone text-xs"></i>${inq.phone}</span>` : ''}
              </div>
            </div>
          </div>
          ${inq.product_name ? `<div class="mb-2"><span class="text-xs bg-primary-50 text-primary px-2 py-0.5 rounded-full font-medium">Product: ${inq.product_name}</span></div>` : ''}
          ${inq.service_name ? `<div class="mb-2"><span class="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Service: ${inq.service_name}</span></div>` : ''}
          <div class="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 leading-relaxed border-l-4 border-primary">${inq.message}</div>
        </div>
        <div class="px-4 pb-4 flex items-center gap-2 flex-wrap">
          <a href="mailto:${inq.email}?subject=Re: Your inquiry on HyProcure" class="btn-primary px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1">
            <i class="fas fa-reply"></i> Reply
          </a>
          <select onchange="updateInquiryStatus(${inq.id}, this.value)" class="border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary">
            ${['new','read','replied','closed'].map(s => `<option value="${s}" ${s === inq.status ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('')}
          </select>
          <button onclick="deleteInquiry(${inq.id})" class="ml-auto text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1">
            <i class="fas fa-trash"></i> Delete
          </button>
        </div>
      </div>
    `).join('');
  } catch (e) {
    console.error('Inquiries load error:', e);
  }
}

async function updateInquiryStatus(id, status) {
  try {
    await adminAPI('PUT', `/inquiries/${id}/status`, { status });
    showToast(`Inquiry marked as ${status}`, 'success');
  } catch {}
}

async function deleteInquiry(id) {
  if (!confirm('Delete this inquiry?')) return;
  try {
    await adminAPI('DELETE', `/inquiries/${id}`);
    showToast('Inquiry deleted', 'info');
    loadInquiries();
  } catch {}
}

function exportInquiries() {
  const token = getAdminToken();
  // Create CSV from current page (simple implementation)
  adminAPI('GET', '/inquiries?limit=500').then(res => {
    const inqs = res.data.inquiries;
    const headers = ['ID', 'Type', 'Name', 'Company', 'Email', 'Phone', 'Message', 'Product', 'Status', 'Date'];
    const rows = inqs.map(i => [i.id, i.inquiry_type, i.name, i.company || '', i.email, i.phone || '', `"${i.message.replace(/"/g, "'")}"`, i.product_name || '', i.status, i.created_at]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'hyprocure-inquiries.csv'; a.click();
    URL.revokeObjectURL(url);
  });
}

async function loadAdminProducts() {
  const search = document.getElementById('product-admin-search')?.value || '';
  const status = document.getElementById('product-admin-status')?.value || '';
  try {
    const res = await adminAPI('GET', `/products?search=${encodeURIComponent(search)}&status=${status}&limit=100`);
    const table = document.getElementById('products-table');
    if (!table) return;

    if (!res.data.products.length) {
      table.innerHTML = '<div class="p-12 text-center text-gray-400 text-sm">No products found</div>';
      return;
    }

    table.innerHTML = `
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-gray-50 border-b border-gray-200">
            <th class="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider">Product</th>
            <th class="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider hidden sm:table-cell">Category</th>
            <th class="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider hidden md:table-cell">Status</th>
            <th class="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          ${res.data.products.map(p => `
            <tr class="hover:bg-gray-50">
              <td class="py-3 px-4">
                <div class="flex items-center gap-3">
                  ${p.featured ? '<span class="w-2 h-2 bg-accent rounded-full flex-shrink-0" title="Featured"></span>' : '<span class="w-2 h-2 bg-gray-200 rounded-full flex-shrink-0"></span>'}
                  <div>
                    <p class="font-medium text-gray-900">${p.name}</p>
                    <p class="text-xs text-gray-400 truncate max-w-xs">${p.short_description || ''}</p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-4 hidden sm:table-cell">
                <span class="text-xs bg-primary-50 text-primary px-2 py-0.5 rounded-full">${p.category_name || 'N/A'}</span>
              </td>
              <td class="py-3 px-4 hidden md:table-cell">
                <span class="text-xs font-medium px-2 py-1 rounded-full ${p.status === 'active' ? 'bg-green-100 text-green-700' : p.status === 'draft' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}">${p.status}</span>
              </td>
              <td class="py-3 px-4">
                <div class="flex items-center gap-2">
                  <a href="/products/${p.slug}" target="_blank" class="p-1.5 text-gray-500 hover:text-primary hover:bg-primary-50 rounded-lg transition-colors" title="View">
                    <i class="fas fa-external-link-alt text-xs"></i>
                  </a>
                  <button onclick="editProduct(${p.id})" class="p-1.5 text-gray-500 hover:text-primary hover:bg-primary-50 rounded-lg transition-colors" title="Edit">
                    <i class="fas fa-edit text-xs"></i>
                  </button>
                  <button onclick="deleteProduct(${p.id})" class="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                    <i class="fas fa-trash text-xs"></i>
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (e) {
    console.error('Products load error:', e);
  }
}

// ============================================================
// PRODUCT DETAIL PAGE — IMAGE GALLERY
// ============================================================
let _galIdx = 0;

function galleryGoTo(idx, total) {
  // hide current
  const prev = document.getElementById(`gslide-${_galIdx}`);
  const prevDot = document.getElementById(`gdot-${_galIdx}`);
  const prevThumb = document.getElementById(`gthumb-${_galIdx}`);
  if (prev) { prev.classList.remove('opacity-100'); prev.classList.add('opacity-0', 'pointer-events-none'); }
  if (prevDot) { prevDot.classList.remove('bg-primary', 'w-4'); prevDot.classList.add('bg-gray-300'); }
  if (prevThumb) { prevThumb.classList.remove('border-primary', 'shadow-sm'); prevThumb.classList.add('border-gray-200'); }

  _galIdx = ((idx % total) + total) % total;

  // show new
  const cur = document.getElementById(`gslide-${_galIdx}`);
  const curDot = document.getElementById(`gdot-${_galIdx}`);
  const curThumb = document.getElementById(`gthumb-${_galIdx}`);
  if (cur) { cur.classList.add('opacity-100'); cur.classList.remove('opacity-0', 'pointer-events-none'); }
  if (curDot) { curDot.classList.add('bg-primary', 'w-4'); curDot.classList.remove('bg-gray-300'); }
  if (curThumb) { curThumb.classList.add('border-primary', 'shadow-sm'); curThumb.classList.remove('border-gray-200'); }

  const counter = document.getElementById('gallery-counter');
  if (counter) counter.textContent = `${_galIdx + 1} / ${total}`;

  // scroll thumbnail into view
  if (curThumb) curThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
}

function galleryNav(dir, total) {
  galleryGoTo(_galIdx + dir, total);
}

// ============================================================
// ADMIN — MULTI-IMAGE MANAGER
// ============================================================
let _adminImageUrls = [];   // working list for the open modal

function renderImageList() {
  const list = document.getElementById('image-list');
  if (!list) return;

  if (_adminImageUrls.length === 0) {
    list.innerHTML = '<p class="text-xs text-gray-400 italic py-1">No images added yet — first image will be the cover.</p>';
    return;
  }

  list.innerHTML = _adminImageUrls.map((url, i) => `
    <div class="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 group" data-idx="${i}">
      <span class="w-5 h-5 flex-shrink-0 text-xs font-bold rounded-full flex items-center justify-center
        ${i === 0 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'}">${i + 1}</span>
      <img src="${url}" alt="preview ${i+1}"
        class="w-10 h-10 object-contain rounded border border-gray-200 bg-white flex-shrink-0"
        onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><text y=%2228%22 font-size=%2224%22>🖼</text></svg>'">
      <span class="flex-1 text-xs text-gray-600 truncate font-mono" title="${url}">${url}</span>
      <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        ${i > 0 ? `<button type="button" onclick="moveImage(${i},-1)" class="w-6 h-6 rounded hover:bg-gray-200 flex items-center justify-center" title="Move up"><i class="fas fa-arrow-up text-xs text-gray-500"></i></button>` : '<span class="w-6"></span>'}
        ${i < _adminImageUrls.length - 1 ? `<button type="button" onclick="moveImage(${i},1)" class="w-6 h-6 rounded hover:bg-gray-200 flex items-center justify-center" title="Move down"><i class="fas fa-arrow-down text-xs text-gray-500"></i></button>` : '<span class="w-6"></span>'}
        <button type="button" onclick="removeImage(${i})" class="w-6 h-6 rounded hover:bg-red-100 flex items-center justify-center" title="Remove">
          <i class="fas fa-times text-xs text-red-500"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function addImageUrl() {
  const input = document.getElementById('p-image-input');
  if (!input) return;
  const url = input.value.trim();
  if (!url) { showToast('Please enter an image URL', 'error'); return; }
  if (_adminImageUrls.includes(url)) { showToast('Image URL already added', 'error'); return; }
  _adminImageUrls.push(url);
  input.value = '';
  renderImageList();
}

function removeImage(idx) {
  _adminImageUrls.splice(idx, 1);
  renderImageList();
}

function moveImage(idx, dir) {
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= _adminImageUrls.length) return;
  [_adminImageUrls[idx], _adminImageUrls[newIdx]] = [_adminImageUrls[newIdx], _adminImageUrls[idx]];
  renderImageList();
}

// Product Modal
function openProductModal(productData) {
  document.getElementById('product-modal-title').textContent = productData ? 'Edit Product' : 'Add Product';
  document.getElementById('product-id').value = productData?.id || '';
  document.getElementById('p-name').value = productData?.name || '';
  document.getElementById('p-short-desc').value = productData?.short_description || '';
  document.getElementById('p-description').value = productData?.description || '';
  document.getElementById('p-pdf').value = productData?.pdf_url || '';
  document.getElementById('p-specs').value = productData?.specifications ?
    (typeof productData.specifications === 'string'
      ? JSON.stringify(JSON.parse(productData.specifications), null, 2)
      : JSON.stringify(productData.specifications, null, 2)) : '';
  document.getElementById('p-status').value = productData?.status || 'active';
  document.getElementById('p-featured').checked = productData?.featured === 1 || productData?.featured === true;

  // Load existing images into the manager
  try {
    _adminImageUrls = JSON.parse(productData?.image_urls || '[]');
    if (!Array.isArray(_adminImageUrls)) _adminImageUrls = [];
  } catch { _adminImageUrls = []; }
  // Clear the add-input
  const inp = document.getElementById('p-image-input');
  if (inp) inp.value = '';
  renderImageList();

  // Populate category dropdown
  const catSel = document.getElementById('p-category');
  catSel.innerHTML = '<option value="">Select Category</option>' +
    adminCategories.filter(c => !c.parent_id).map(c =>
      `<option value="${c.id}" ${productData?.category_id == c.id ? 'selected' : ''}>${c.name}</option>`
    ).join('');

  // Populate subcategory
  if (productData?.category_id) {
    populateSubcategories(productData.category_id, productData?.subcategory_id);
  }

  catSel.onchange = () => populateSubcategories(catSel.value, null);

  document.getElementById('product-modal').classList.remove('hidden');
}

function populateSubcategories(categoryId, selectedId) {
  const subSel = document.getElementById('p-subcategory');
  const subs = adminCategories.filter(c => c.parent_id == categoryId);
  subSel.innerHTML = '<option value="">None</option>' +
    subs.map(s => `<option value="${s.id}" ${selectedId == s.id ? 'selected' : ''}>${s.name}</option>`).join('');
}

function closeProductModal() {
  document.getElementById('product-modal').classList.add('hidden');
  document.getElementById('product-form').reset();
  _adminImageUrls = [];
  renderImageList();
}

async function editProduct(id) {
  try {
    const res = await adminAPI('GET', `/products?limit=200`);
    const product = res.data.products.find(p => p.id === id);
    if (product) openProductModal(product);
  } catch {}
}

async function saveProduct(event) {
  event.preventDefault();
  const id = document.getElementById('product-id').value;

  // If user typed something in the add-input but forgot to click Add, auto-add it
  const inp = document.getElementById('p-image-input');
  if (inp && inp.value.trim() && !_adminImageUrls.includes(inp.value.trim())) {
    _adminImageUrls.push(inp.value.trim());
    inp.value = '';
    renderImageList();
  }

  let specs = null;
  try {
    const specStr = document.getElementById('p-specs').value;
    if (specStr) specs = JSON.parse(specStr);
  } catch {
    showToast('Invalid JSON in specifications', 'error');
    return;
  }

  const data = {
    name: document.getElementById('p-name').value,
    category_id: parseInt(document.getElementById('p-category').value),
    subcategory_id: document.getElementById('p-subcategory').value ? parseInt(document.getElementById('p-subcategory').value) : null,
    short_description: document.getElementById('p-short-desc').value,
    description: document.getElementById('p-description').value,
    specifications: specs,
    image_urls: _adminImageUrls,
    pdf_url: document.getElementById('p-pdf').value,
    status: document.getElementById('p-status').value,
    featured: document.getElementById('p-featured').checked,
  };

  try {
    if (id) {
      await adminAPI('PUT', `/products/${id}`, data);
      showToast('Product updated', 'success');
    } else {
      await adminAPI('POST', '/products', data);
      showToast('Product created', 'success');
    }
    closeProductModal();
    loadAdminProducts();
  } catch (e) {
    showToast(e.response?.data?.error || 'Failed to save product', 'error');
  }
}

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  try {
    await adminAPI('DELETE', `/products/${id}`);
    showToast('Product deleted', 'info');
    loadAdminProducts();
  } catch {}
}

// Categories
async function loadAdminCategories() {
  try {
    const res = await adminAPI('GET', '/categories');
    const cats = res.data.categories || [];
    const list = document.getElementById('categories-list');
    if (!list) return;

    const parents = cats.filter(c => !c.parent_id);
    const children = cats.filter(c => c.parent_id);

    list.innerHTML = `
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-gray-50 border-b border-gray-200">
            <th class="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase">Category</th>
            <th class="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase hidden sm:table-cell">Type</th>
            <th class="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          ${parents.map(cat => `
            <tr class="hover:bg-gray-50 font-medium">
              <td class="py-3 px-4 flex items-center gap-2">
                <i class="fas ${cat.icon || 'fa-folder'} text-primary text-sm w-5"></i>
                ${cat.name}
              </td>
              <td class="py-3 px-4 hidden sm:table-cell"><span class="text-xs bg-primary-50 text-primary px-2 py-0.5 rounded-full">Parent</span></td>
              <td class="py-3 px-4">
                <div class="flex gap-2">
                  <button onclick="editCategory(${cat.id})" class="p-1.5 hover:bg-primary-50 rounded-lg text-gray-500 hover:text-primary"><i class="fas fa-edit text-xs"></i></button>
                  <button onclick="deleteCategory(${cat.id})" class="p-1.5 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600"><i class="fas fa-trash text-xs"></i></button>
                </div>
              </td>
            </tr>
            ${children.filter(c => c.parent_id === cat.id).map(sub => `
              <tr class="hover:bg-gray-50 bg-gray-50/50">
                <td class="py-2.5 px-4 pl-10 text-gray-600 flex items-center gap-2">
                  <i class="fas fa-level-up-alt fa-rotate-90 text-xs text-gray-400 w-5"></i>
                  ${sub.name}
                </td>
                <td class="py-2.5 px-4 hidden sm:table-cell"><span class="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">Sub</span></td>
                <td class="py-2.5 px-4">
                  <div class="flex gap-2">
                    <button onclick="editCategory(${sub.id})" class="p-1.5 hover:bg-primary-50 rounded-lg text-gray-500 hover:text-primary"><i class="fas fa-edit text-xs"></i></button>
                    <button onclick="deleteCategory(${sub.id})" class="p-1.5 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600"><i class="fas fa-trash text-xs"></i></button>
                  </div>
                </td>
              </tr>
            `).join('')}
          `).join('')}
        </tbody>
      </table>
    `;
  } catch {}
}

function openCategoryModal(catData) {
  document.getElementById('category-modal-title').textContent = catData ? 'Edit Category' : 'Add Category';
  document.getElementById('cat-id').value = catData?.id || '';
  document.getElementById('cat-name').value = catData?.name || '';
  document.getElementById('cat-icon').value = catData?.icon || '';
  document.getElementById('cat-description').value = catData?.description || '';
  document.getElementById('cat-sort').value = catData?.sort_order || '0';

  const sel = document.getElementById('cat-parent');
  sel.innerHTML = '<option value="">Top Level Category</option>' +
    adminCategories.filter(c => !c.parent_id).map(c => 
      `<option value="${c.id}" ${catData?.parent_id == c.id ? 'selected' : ''}>${c.name}</option>`
    ).join('');

  document.getElementById('category-modal').classList.remove('hidden');
}

function closeCategoryModal() {
  document.getElementById('category-modal').classList.add('hidden');
  document.getElementById('category-form').reset();
}

function editCategory(id) {
  const cat = adminCategories.find(c => c.id === id);
  if (cat) openCategoryModal(cat);
}

async function saveCategory(event) {
  event.preventDefault();
  const id = document.getElementById('cat-id').value;
  const data = {
    name: document.getElementById('cat-name').value,
    parent_id: document.getElementById('cat-parent').value || null,
    icon: document.getElementById('cat-icon').value,
    description: document.getElementById('cat-description').value,
    sort_order: parseInt(document.getElementById('cat-sort').value) || 0,
  };
  try {
    if (id) await adminAPI('PUT', `/categories/${id}`, data);
    else await adminAPI('POST', '/categories', data);
    showToast(`Category ${id ? 'updated' : 'created'}`, 'success');
    closeCategoryModal();
    await loadAdminCategoriesData();
    loadAdminCategories();
  } catch (e) {
    showToast(e.response?.data?.error || 'Failed', 'error');
  }
}

async function deleteCategory(id) {
  if (!confirm('Delete this category?')) return;
  try {
    await adminAPI('DELETE', `/categories/${id}`);
    showToast('Category deleted', 'info');
    await loadAdminCategoriesData();
    loadAdminCategories();
  } catch {}
}

// Services Admin
async function loadAdminServices() {
  try {
    const res = await adminAPI('GET', '/services');
    const container = document.getElementById('services-admin-list');
    if (!container) return;

    if (!res.data.services.length) {
      container.innerHTML = '<div class="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400 col-span-2">No services found</div>';
      return;
    }

    container.innerHTML = res.data.services.map(svc => {
      const caps = (() => { try { return JSON.parse(svc.capabilities || '[]') } catch { return [] } })();
      return `
        <div class="bg-white rounded-xl border border-gray-200 p-5">
          <div class="flex items-start justify-between mb-3">
            <div>
              <span class="text-xs text-gray-500">${svc.category}</span>
              <h3 class="font-semibold text-gray-900">${svc.name}</h3>
            </div>
            <span class="text-xs font-medium px-2 py-0.5 rounded-full ${svc.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}">${svc.status}</span>
          </div>
          <p class="text-sm text-gray-600 mb-3">${svc.short_description || ''}</p>
          ${caps.length > 0 ? `<ul class="space-y-1 mb-4">${caps.slice(0,3).map(c => `<li class="text-xs text-gray-500 flex items-center gap-1"><i class="fas fa-check text-green-500"></i>${c}</li>`).join('')}${caps.length > 3 ? `<li class="text-xs text-gray-400">+${caps.length - 3} more</li>` : ''}</ul>` : ''}
          <div class="flex gap-2">
            <button onclick="editService(${svc.id})" class="flex-1 border border-gray-300 py-1.5 rounded-lg text-xs font-medium hover:bg-gray-50 flex items-center justify-center gap-1">
              <i class="fas fa-edit"></i> Edit
            </button>
            <button onclick="deleteService(${svc.id})" class="px-3 py-1.5 text-red-500 hover:bg-red-50 rounded-lg text-xs"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      `;
    }).join('');
  } catch {}
}

function openServiceModal(svcData) {
  document.getElementById('service-modal-title').textContent = svcData ? 'Edit Service' : 'Add Service';
  document.getElementById('svc-id').value = svcData?.id || '';
  document.getElementById('svc-name').value = svcData?.name || '';
  document.getElementById('svc-category').value = svcData?.category || 'Manufacturing Services';
  document.getElementById('svc-short-desc').value = svcData?.short_description || '';
  document.getElementById('svc-description').value = svcData?.description || '';
  document.getElementById('svc-status').value = svcData?.status || 'active';
  const caps = (() => { try { return JSON.parse(svcData?.capabilities || '[]') } catch { return [] } })();
  document.getElementById('svc-capabilities').value = caps.join('\n');
  document.getElementById('service-modal').classList.remove('hidden');
}

function closeServiceModal() {
  document.getElementById('service-modal').classList.add('hidden');
  document.getElementById('service-form').reset();
}

async function editService(id) {
  try {
    const res = await adminAPI('GET', '/services');
    const svc = res.data.services.find(s => s.id === id);
    if (svc) openServiceModal(svc);
  } catch {}
}

async function saveService(event) {
  event.preventDefault();
  const id = document.getElementById('svc-id').value;
  const capsText = document.getElementById('svc-capabilities').value;
  const data = {
    name: document.getElementById('svc-name').value,
    category: document.getElementById('svc-category').value,
    short_description: document.getElementById('svc-short-desc').value,
    description: document.getElementById('svc-description').value,
    capabilities: capsText.split('\n').map(l => l.trim()).filter(Boolean),
    status: document.getElementById('svc-status').value,
  };
  try {
    if (id) await adminAPI('PUT', `/services/${id}`, data);
    else await adminAPI('POST', '/services', data);
    showToast(`Service ${id ? 'updated' : 'created'}`, 'success');
    closeServiceModal();
    loadAdminServices();
  } catch (e) {
    showToast(e.response?.data?.error || 'Failed', 'error');
  }
}

async function deleteService(id) {
  if (!confirm('Delete this service?')) return;
  try {
    await adminAPI('DELETE', `/services/${id}`);
    showToast('Service deleted', 'info');
    loadAdminServices();
  } catch {}
}

// ============================================================
// DATE FORMATTER
// ============================================================
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + 
    ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// ============================================================
// SUPPLIER SIGNUP FORM (homepage)
// ============================================================
async function submitSupplierSignup(event) {
  event.preventDefault();
  const form = document.getElementById('supplier-signup-form');
  const btn  = document.getElementById('ss-submit-btn');
  if (!form || !btn) return;

  // Collect checked categories
  const cats = [...form.querySelectorAll('input[name="product_categories"]:checked')]
    .map(el => el.value);

  const data = {
    company_name:        form.querySelector('#ss-company').value.trim(),
    email:               form.querySelector('#ss-email').value.trim(),
    rep_name:            form.querySelector('#ss-rep').value.trim(),
    phone:               form.querySelector('#ss-phone').value.trim(),
    website:             form.querySelector('#ss-website').value.trim(),
    product_description: form.querySelector('#ss-products').value.trim(),
    product_categories:  cats,
    annual_turnover:     form.querySelector('#ss-turnover').value,
    gst_number:          form.querySelector('#ss-gst').value.trim(),
    city:                form.querySelector('#ss-city').value.trim(),
    state:               form.querySelector('#ss-state').value,
    message:             form.querySelector('#ss-message').value.trim(),
  };

  const orig = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting…';
  btn.disabled = true;

  try {
    await axios.post('/api/supplier-signup', data);
    form.classList.add('hidden');
    document.getElementById('supplier-signup-success').classList.remove('hidden');
  } catch (err) {
    const msg = err.response?.data?.error || 'Submission failed. Please try again.';
    showToast(msg, 'error');
    btn.innerHTML = orig;
    btn.disabled = false;
  }
}

// ============================================================
// ADMIN — SUPPLIER SIGNUPS
// ============================================================
async function loadSupplierSignups() {
  const status = document.getElementById('supplier-filter-status')?.value || '';
  const list   = document.getElementById('suppliers-list');
  if (!list) return;

  list.innerHTML = '<div class="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm"><i class="fas fa-spinner fa-spin mr-2"></i>Loading…</div>';

  try {
    const res = await adminAPI('GET', `/supplier-signups?status=${status}`);
    const { signups, total, new_count } = res.data;

    // Update badge
    const sBadge = document.getElementById('supplier-badge');
    if (sBadge) {
      if (new_count > 0) { sBadge.textContent = new_count; sBadge.classList.remove('hidden'); }
      else sBadge.classList.add('hidden');
    }

    if (!signups || signups.length === 0) {
      list.innerHTML = '<div class="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">No supplier applications found</div>';
      return;
    }

    const statusColors = {
      new:      'bg-blue-100 text-blue-700',
      reviewed: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
    };

    list.innerHTML = signups.map(s => {
      const cats = (() => { try { return JSON.parse(s.product_categories || '[]'); } catch { return []; } })();
      return `
        <div class="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
          <div class="flex flex-col sm:flex-row sm:items-start gap-4">
            <!-- Left: icon -->
            <div class="w-11 h-11 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <i class="fas fa-store text-primary"></i>
            </div>
            <!-- Middle: details -->
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <h3 class="font-semibold text-gray-900">${s.company_name}</h3>
                <span class="text-xs font-semibold px-2 py-0.5 rounded-full ${statusColors[s.status] || 'bg-gray-100 text-gray-600'}">${s.status}</span>
                ${s.status === 'new' ? '<span class="w-2 h-2 bg-blue-500 rounded-full animate-pulse" title="New"></span>' : ''}
              </div>
              <p class="text-sm text-gray-500 mb-2">
                <i class="fas fa-user mr-1.5 text-gray-300"></i>${s.rep_name}
                &nbsp;·&nbsp;
                <a href="mailto:${s.email}" class="text-primary hover:underline">${s.email}</a>
                ${s.phone ? `&nbsp;·&nbsp;<a href="tel:${s.phone}" class="hover:text-primary">${s.phone}</a>` : ''}
              </p>
              ${s.city || s.state ? `<p class="text-xs text-gray-400 mb-2"><i class="fas fa-map-marker-alt mr-1.5"></i>${[s.city, s.state].filter(Boolean).join(', ')}</p>` : ''}
              ${cats.length > 0 ? `<div class="flex flex-wrap gap-1.5 mb-3">${cats.map(c => `<span class="text-[11px] bg-primary-50 text-primary px-2 py-0.5 rounded-full">${c}</span>`).join('')}</div>` : ''}
              <div class="bg-gray-50 rounded-lg p-3 mb-3">
                <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Products to List</p>
                <p class="text-sm text-gray-700 leading-relaxed">${s.product_description}</p>
              </div>
              ${s.website ? `<a href="${s.website}" target="_blank" rel="noopener" class="text-xs text-primary hover:underline inline-flex items-center gap-1"><i class="fas fa-external-link-alt"></i>${s.website}</a>` : ''}
              ${s.annual_turnover ? `<span class="text-xs text-gray-400 ml-3"><i class="fas fa-chart-bar mr-1"></i>${s.annual_turnover}</span>` : ''}
              <p class="text-xs text-gray-400 mt-2"><i class="fas fa-clock mr-1"></i>Applied ${formatDate(s.created_at)}</p>
            </div>
            <!-- Right: actions -->
            <div class="flex sm:flex-col gap-2 flex-shrink-0">
              <select onchange="updateSupplierStatus(${s.id}, this.value)"
                class="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary bg-white">
                <option value="new"      ${s.status==='new'      ? 'selected':''}>New</option>
                <option value="reviewed" ${s.status==='reviewed' ? 'selected':''}>Reviewed</option>
                <option value="approved" ${s.status==='approved' ? 'selected':''}>Approved</option>
                <option value="rejected" ${s.status==='rejected' ? 'selected':''}>Rejected</option>
              </select>
              <button onclick="deleteSupplierSignup(${s.id})"
                class="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                <i class="fas fa-trash text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (e) {
    list.innerHTML = `<div class="bg-white rounded-xl border border-red-200 p-8 text-center text-red-500 text-sm">Failed to load applications: ${e.message || e}</div>`;
  }
}

async function updateSupplierStatus(id, status) {
  try {
    await adminAPI('PUT', `/supplier-signups/${id}/status`, { status });
    showToast(`Status updated to "${status}"`, 'success');
    loadSupplierSignups();
  } catch {
    showToast('Failed to update status', 'error');
  }
}

async function deleteSupplierSignup(id) {
  if (!confirm('Delete this supplier application?')) return;
  try {
    await adminAPI('DELETE', `/supplier-signups/${id}`);
    showToast('Application deleted', 'info');
    loadSupplierSignups();
  } catch {
    showToast('Failed to delete', 'error');
  }
}

// ============================================================
// PAGE INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
  const path = window.location.pathname;

  // Admin dashboard init
  if (path === '/admin') {
    initAdmin();
  }

  // Admin login check
  if (path === '/admin/login') {
    const token = localStorage.getItem('hyprocure_admin_token');
    if (token) {
      // Verify token is still valid
      axios.get('/api/admin/verify', { headers: { 'X-Admin-Token': token } })
        .then(() => { window.location.href = '/admin'; })
        .catch(() => {}); // Token invalid, stay on login
    }
  }

  // Product detail page: keyboard navigation for gallery
  if (path.startsWith('/products/')) {
    const wrap = document.getElementById('gallery-wrap');
    if (wrap) {
      // Count slides
      let total = 0;
      while (document.getElementById(`gslide-${total}`)) total++;
      if (total > 1) {
        document.addEventListener('keydown', function(e) {
          if (e.key === 'ArrowLeft')  galleryNav(-1, total);
          if (e.key === 'ArrowRight') galleryNav(1,  total);
        });

        // Touch / swipe support
        let touchStartX = 0;
        wrap.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
        wrap.addEventListener('touchend',   e => {
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 40) galleryNav(dx < 0 ? 1 : -1, total);
        });
      }
    }
  }
});
