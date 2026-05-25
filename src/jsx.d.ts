import 'hono'

declare module 'hono' {
  interface ContextRenderer {
    title?: string
    description?: string
  }
}
