import { describe, expect, it } from 'vitest'
import { createInquirySchema } from '../schemas/inquiry.schema'
import { loginSchema } from '../schemas/auth.schema'

describe('schemas', () => {
  it('validates inquiry payload', () => {
    const result = createInquirySchema.safeParse({
      name: 'Test User',
      email: 'test@example.com',
      message: 'This is a long enough message.',
      inquiry_type: 'general',
    })
    expect(result.success).toBe(true)
  })

  it('rejects short inquiry message', () => {
    const result = createInquirySchema.safeParse({
      name: 'Test',
      email: 'test@example.com',
      message: 'short',
    })
    expect(result.success).toBe(false)
  })

  it('validates admin login email', () => {
    const result = loginSchema.safeParse({
      email: 'admin@hyprocure.com',
      password: 'securepass',
    })
    expect(result.success).toBe(true)
  })
})
