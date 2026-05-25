import { jsxRenderer, useRequestContext } from 'hono/jsx-renderer'

export const renderer = jsxRenderer((props: { children?: unknown; title?: string; description?: string }) => {
  const { children, title, description } = props
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{title || 'HyProcure – India\'s Hydrogen Sourcing Platform'}</title>
        <meta name="description" content={description || 'B2B sourcing platform for hydrogen economy – systems, components, and services across India\'s hydrogen value chain.'} />
        <link rel="icon" type="image/svg+xml" href="/static/favicon.svg" />
        {/* Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
        {/* Icons */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" />
        {/* Tailwind */}
        <script src="https://cdn.tailwindcss.com"></script>
        <script dangerouslySetInnerHTML={{__html: `
          tailwind.config = {
            theme: {
              extend: {
                colors: {
                  primary: { DEFAULT: '#004AAD', 50: '#e6effa', 100: '#ccd9f5', 200: '#99b3eb', 300: '#668ddf', 400: '#3367d6', 500: '#004AAD', 600: '#003d91', 700: '#002f70', 800: '#00224f', 900: '#001430' },
                  accent: { DEFAULT: '#FF6B00', 50: '#fff3e6', 100: '#ffd9b3', 200: '#ffb366', 300: '#ff8c1a', 400: '#ff7800', 500: '#FF6B00', 600: '#d45900', 700: '#a84700', 800: '#7b3400', 900: '#4e2100' },
                  hydrogen: { green: '#00B894', blue: '#004AAD', orange: '#FF6B00' }
                },
                fontFamily: {
                  sans: ['Inter', 'system-ui', 'sans-serif'],
                  display: ['Space Grotesk', 'Inter', 'sans-serif']
                }
              }
            }
          }
        `}} />
        <style dangerouslySetInnerHTML={{__html: `
          * { scroll-behavior: smooth; }
          body { font-family: 'Inter', sans-serif; }
          .font-display { font-family: 'Space Grotesk', sans-serif; }
          .nav-link { transition: color 0.2s; }
          .nav-link:hover { color: #FF6B00; }
          .nav-link.active { color: #FF6B00; border-bottom: 2px solid #FF6B00; }
          .product-card { transition: transform 0.2s, box-shadow 0.2s; }
          .product-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,74,173,0.15); }
          .btn-primary { background: #004AAD; color: white; transition: background 0.2s, transform 0.1s; }
          .btn-primary:hover { background: #003d91; transform: translateY(-1px); }
          .btn-accent { background: #FF6B00; color: white; transition: background 0.2s, transform 0.1s; }
          .btn-accent:hover { background: #d45900; transform: translateY(-1px); }
          .btn-outline { border: 2px solid #004AAD; color: #004AAD; transition: all 0.2s; }
          .btn-outline:hover { background: #004AAD; color: white; }
          .category-card { transition: all 0.2s; border: 2px solid transparent; }
          .category-card:hover { border-color: #004AAD; background: #e6effa; }
          .tab-btn.active { border-bottom: 3px solid #004AAD; color: #004AAD; background: white; }
          .tab-content { display: none; }
          .tab-content.active { display: block; }
          .dropdown-menu { display: none; position: absolute; top: 100%; left: 0; z-index: 50; }
          .dropdown:hover .dropdown-menu { display: block; }
          .hero-gradient { background: linear-gradient(135deg, #001f5c 0%, #004AAD 50%, #0066cc 100%); }
          .spec-row:nth-child(even) { background: #f8faff; }
          .toast { position: fixed; bottom: 24px; right: 24px; z-index: 9999; transition: all 0.3s; }
          @media (max-width: 768px) {
            .hero-gradient { background: linear-gradient(180deg, #001f5c 0%, #004AAD 100%); }
          }
        `}} />
      </head>
      <body class="bg-gray-50 text-gray-800 min-h-screen flex flex-col">
        <div id="app" class="flex flex-col min-h-screen">
          {children}
        </div>
        {/* Toast container */}
        <div id="toast-container"></div>
        {/* Global JS */}
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
      </body>
    </html>
  )
})
