import { Hono } from 'hono'
import type { Bindings } from '../../types'
import { createServiceClient } from '../../lib/supabase'
import { errorResponse } from '../../lib/errors'
import { requireAdmin } from '../../middleware/auth'

const uploads = new Hono<{ Bindings: Bindings }>()

uploads.post('/', requireAdmin, async (c) => {
  try {
    const form = await c.req.formData()
    const file = form.get('file')
    const bucket = (form.get('bucket') as string) || 'product-images'

    if (!file || typeof file === 'string' || typeof (file as File).arrayBuffer !== 'function') {
      return c.json({ error: 'file is required', code: 'VALIDATION_ERROR' }, 400)
    }
    const uploadFile = file as File
    if (!['product-images', 'documents'].includes(bucket)) {
      return c.json({ error: 'Invalid bucket', code: 'VALIDATION_ERROR' }, 400)
    }

    const ext = uploadFile.name.split('.').pop() ?? 'bin'
    const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`

    const supabase = createServiceClient(c.env)
    const buffer = await uploadFile.arrayBuffer()
    const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
      contentType: uploadFile.type,
      upsert: false,
    })

    if (error) throw error

    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(path)

    return c.json({
      success: true,
      url: publicData.publicUrl,
      path,
      bucket,
    })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

export default uploads
