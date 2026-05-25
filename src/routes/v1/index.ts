import { Hono } from 'hono'
import type { Bindings } from '../../types'
import health from './health'
import products from './products'
import categories from './categories'
import services from './services'
import inquiries from './inquiries'
import supplierSignup from './supplier-signup'
import admin from './admin'
import uploads from './uploads'

const v1 = new Hono<{ Bindings: Bindings }>()

v1.route('/health', health)
v1.route('/products', products)
v1.route('/categories', categories)
v1.route('/services', services)
v1.route('/inquiries', inquiries)
v1.route('/supplier-signup', supplierSignup)
v1.route('/admin', admin)
v1.route('/admin/uploads', uploads)

export default v1
