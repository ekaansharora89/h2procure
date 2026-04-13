// Utility functions for HyProcure

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function parseJSON<T>(str: string | null, fallback: T): T {
  if (!str) return fallback;
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Simple password hashing using Web Crypto API (available in Workers)
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const computedHash = await hashPassword(password);
  return computedHash === hash;
}

// Generate simple session token
export function generateToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
}

// Send email notification via SendGrid or similar
export async function sendInquiryEmail(
  apiKey: string,
  adminEmail: string,
  inquiry: {
    name: string;
    company?: string;
    email: string;
    phone?: string;
    message: string;
    productName?: string;
    serviceName?: string;
    inquiryType: string;
  }
): Promise<boolean> {
  if (!apiKey || !adminEmail) return false;

  const subject = inquiry.productName
    ? `New Inquiry for ${inquiry.productName} – HyProcure`
    : inquiry.serviceName
    ? `New Service Inquiry: ${inquiry.serviceName} – HyProcure`
    : `New General Inquiry – HyProcure`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #004AAD; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">HyProcure</h1>
        <p style="color: #cde; margin: 5px 0;">New ${inquiry.inquiryType} Inquiry</p>
      </div>
      <div style="padding: 30px; background: #f9f9f9;">
        ${inquiry.productName ? `<p><strong>Product:</strong> ${inquiry.productName}</p>` : ''}
        ${inquiry.serviceName ? `<p><strong>Service:</strong> ${inquiry.serviceName}</p>` : ''}
        <p><strong>Name:</strong> ${inquiry.name}</p>
        ${inquiry.company ? `<p><strong>Company:</strong> ${inquiry.company}</p>` : ''}
        <p><strong>Email:</strong> <a href="mailto:${inquiry.email}">${inquiry.email}</a></p>
        ${inquiry.phone ? `<p><strong>Phone:</strong> ${inquiry.phone}</p>` : ''}
        <hr style="border: 1px solid #ddd; margin: 20px 0;" />
        <p><strong>Message:</strong></p>
        <div style="background: white; padding: 15px; border-left: 4px solid #004AAD; border-radius: 4px;">
          ${inquiry.message.replace(/\n/g, '<br>')}
        </div>
      </div>
      <div style="padding: 15px; background: #eee; text-align: center; font-size: 12px; color: #666;">
        This inquiry was submitted via HyProcure – India's Hydrogen Sourcing Platform
      </div>
    </div>
  `;

  try {
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: adminEmail }] }],
        from: { email: 'noreply@hyprocure.com', name: 'HyProcure Platform' },
        reply_to: { email: inquiry.email, name: inquiry.name },
        subject,
        content: [{ type: 'text/html', value: html }]
      })
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Category icons mapping
export const CATEGORY_ICONS: Record<string, string> = {
  'hydrogen-gas': 'fa-atom',
  'electrolyzers-fuel-cells': 'fa-bolt',
  'storage-systems': 'fa-database',
  'refuelling-infrastructure': 'fa-gas-pump',
  'sensors-instrumentation': 'fa-gauge-high',
  'balance-of-plant': 'fa-sitemap',
  'valves-fittings': 'fa-wrench',
  'membranes-materials': 'fa-layer-group',
};
