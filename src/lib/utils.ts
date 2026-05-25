// Utility functions for HyProcure

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

export function parseJSON<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback
  if (typeof value === 'object') return value as T
  if (typeof value !== 'string') return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function normalizeImageUrls(value: unknown): string[] {
  return parseJSON<string[]>(value, [])
}

export function normalizeSpecs(value: unknown): Record<string, string> {
  return parseJSON<Record<string, string>>(value, {})
}

export function normalizeCapabilities(value: unknown): string[] {
  return parseJSON<string[]>(value, [])
}

export function isFeatured(value: boolean | number | undefined): boolean {
  return value === true || value === 1
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Send email notification via SendGrid
export async function sendInquiryEmail(
  apiKey: string,
  adminEmail: string,
  inquiry: {
    name: string
    company?: string
    email: string
    phone?: string
    message: string
    productName?: string
    serviceName?: string
    inquiryType: string
  }
): Promise<boolean> {
  if (!apiKey || !adminEmail) return false

  const subject = inquiry.productName
    ? `New Inquiry for ${inquiry.productName} – HyProcure`
    : inquiry.serviceName
      ? `New Service Inquiry: ${inquiry.serviceName} – HyProcure`
      : `New General Inquiry – HyProcure`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #004AAD; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">HyProcure</h1>
        <p style="color: #cde; margin: 5px 0;">New ${escapeHtml(inquiry.inquiryType)} Inquiry</p>
      </div>
      <div style="padding: 30px; background: #f9f9f9;">
        ${inquiry.productName ? `<p><strong>Product:</strong> ${escapeHtml(inquiry.productName)}</p>` : ''}
        ${inquiry.serviceName ? `<p><strong>Service:</strong> ${escapeHtml(inquiry.serviceName)}</p>` : ''}
        <p><strong>Name:</strong> ${escapeHtml(inquiry.name)}</p>
        ${inquiry.company ? `<p><strong>Company:</strong> ${escapeHtml(inquiry.company)}</p>` : ''}
        <p><strong>Email:</strong> <a href="mailto:${escapeHtml(inquiry.email)}">${escapeHtml(inquiry.email)}</a></p>
        ${inquiry.phone ? `<p><strong>Phone:</strong> ${escapeHtml(inquiry.phone)}</p>` : ''}
        <hr style="border: 1px solid #ddd; margin: 20px 0;" />
        <p><strong>Message:</strong></p>
        <div style="background: white; padding: 15px; border-left: 4px solid #004AAD; border-radius: 4px;">
          ${escapeHtml(inquiry.message).replace(/\n/g, '<br>')}
        </div>
      </div>
      <div style="padding: 15px; background: #eee; text-align: center; font-size: 12px; color: #666;">
        This inquiry was submitted via HyProcure – India's Hydrogen Sourcing Platform
      </div>
    </div>
  `

  try {
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: adminEmail }] }],
        from: { email: 'noreply@hyprocure.com', name: 'HyProcure Platform' },
        reply_to: { email: inquiry.email, name: inquiry.name },
        subject,
        content: [{ type: 'text/html', value: html }],
      }),
    })
    return response.ok
  } catch {
    return false
  }
}

export const CATEGORY_ICONS: Record<string, string> = {
  'hydrogen-gas': 'fa-atom',
  'electrolyzers-fuel-cells': 'fa-bolt',
  'storage-systems': 'fa-database',
  'refuelling-infrastructure': 'fa-gas-pump',
  'sensors-instrumentation': 'fa-gauge-high',
  'balance-of-plant': 'fa-sitemap',
  'valves-fittings': 'fa-wrench',
  'membranes-materials': 'fa-layer-group',
}
