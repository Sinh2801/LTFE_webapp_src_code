import type { Category, MailMessage, Product, Order, OrderStatus, PaymentMethod, Review, WarrantyStatus, Voucher, WarrantyType } from '../libs/types'
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_USERS, SEED_ORDERS, SEED_VOUCHERS, makeSeedReviews, type SeedUser } from './seed'

const DB_KEY = 'fakeDb'
const DB_VERSION = 23
const COMPATIBLE_VERSION = 22

export interface FakeProduct extends Product {
    previewFileId?: string
    sourceFileId?: string
    sourceFileName?: string
    sourceFileSize?: number
}

export interface StoredOrder {
    id: string
    userId: string
    items: Order['items']
    subtotal?: number
    discountAmount?: number
    voucherCode?: string | null
    total: number
    status: OrderStatus
    paymentMethod: PaymentMethod | null
    createdAt: string
    paidAt: string | null
    payOutcome: 'paid' | 'failed' | null
    payResolveAt: number | null
}

export interface DownloadLog {
    id: string
    userId: string
    productId: string
    at: string
}

export interface StoredTicket {
    id: string
    userId: string
    productId: string
    productTitle: string
    orderId: string
    type: WarrantyType
    description: string
    status: WarrantyStatus
    reply: string | null
    createdAt: string
    updatedAt: string
    processAt: number | null
    resolveAt: number | null
}


export interface ResetRecord {
    email: string
    code: string
    expiresAt: number
    attempts: number
    resendAt: number
    resetToken: string | null
    tokenExpiresAt: number | null
}

export interface LoginAttempt {
    count: number
    lockedUntil: number
}

export interface FakeDb {
    version: number
    seq: number
    users: SeedUser[]
    sessions: Record<string, string>
    products: FakeProduct[]
    orders: StoredOrder[]
    categories: Category[]
    reviews: Review[]
    downloads: DownloadLog[]
    vouchers: Voucher[]
    tickets: StoredTicket[]
    sessionExpiry: Record<string, number>
    loginAttempts: Record<string, LoginAttempt>
    resets: ResetRecord[]
    mailbox: MailMessage[]
}

function seedDb(): FakeDb {
    return {
        version: DB_VERSION,
        seq: 100,
        users: SEED_USERS.map((u) => ({ ...u })),
        sessions: {},
        vouchers: SEED_VOUCHERS.map((v) => ({ ...v })),
        products: SEED_PRODUCTS.map((p: Product) => ({ ...p })),
        orders: SEED_ORDERS.map((o) => ({ ...o, items: o.items.map((i) => ({ ...i })), payOutcome: null, payResolveAt: null })),
        categories: SEED_CATEGORIES.map((c: Category) => ({ ...c })),
        reviews: makeSeedReviews(),
        downloads: [],
        tickets: [],
        sessionExpiry: {},
        loginAttempts: {},
        resets: [],
        mailbox: [],
    }
}

export function saveDb(db: FakeDb): void {
    try {
        localStorage.setItem(DB_KEY, JSON.stringify(db))
    } catch {
    }
}

export function loadDb(): FakeDb {
    let db: FakeDb | null = null
    try {
        const raw = localStorage.getItem(DB_KEY)
        if (raw) {
            const parsed = JSON.parse(raw) as Partial<FakeDb>
            if (parsed.version === DB_VERSION || parsed.version === COMPATIBLE_VERSION) {
                db = {
                    version: DB_VERSION,
                    seq: typeof parsed.seq === 'number' ? parsed.seq : 100,
                    users: Array.isArray(parsed.users) ? parsed.users : [],
                    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
                    vouchers: Array.isArray(parsed.vouchers) ? parsed.vouchers : SEED_VOUCHERS.map((v) => ({ ...v })),
                    sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
                    products: Array.isArray(parsed.products) ? parsed.products : SEED_PRODUCTS.map((p: Product) => ({ ...p })),
                    categories: Array.isArray(parsed.categories)
                        ? parsed.categories
                        : SEED_CATEGORIES.map((c: Category) => ({ ...c })),
                    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : makeSeedReviews(),
                    downloads: Array.isArray(parsed.downloads) ? parsed.downloads : [],
                    tickets: Array.isArray(parsed.tickets) ? parsed.tickets : [],
                    sessionExpiry: parsed.sessionExpiry && typeof parsed.sessionExpiry === 'object' ? parsed.sessionExpiry : {},
                    loginAttempts: parsed.loginAttempts && typeof parsed.loginAttempts === 'object' ? parsed.loginAttempts : {},
                    resets: Array.isArray(parsed.resets) ? parsed.resets : [],
                    mailbox: Array.isArray(parsed.mailbox) ? parsed.mailbox : [],
                }
                let changed = parsed.version !== DB_VERSION
                if (!Array.isArray(parsed.reviews)) changed = true
                if (!Array.isArray(parsed.vouchers) || parsed.vouchers.length === 0) {
                    db.vouchers = SEED_VOUCHERS.map((v) => ({ ...v }))
                    changed = true
                }
                for (const order of SEED_ORDERS) {
                    if (!db.orders.some((item) => item.id === order.id)) {
                        db.orders.push({ ...order, items: order.items.map((i) => ({ ...i })), payOutcome: null, payResolveAt: null })
                        changed = true
                    }
                }
                const existing = new Set(db.users.map((u) => u.email.toLowerCase()))
                for (const user of db.users) {
                    const legacyUser = user as SeedUser & { role: string }
                    if (legacyUser.role !== 'buyer') {
                        user.role = 'buyer'
                        changed = true
                    }
                }
                for (const product of db.products) {
                    const legacyProduct = product as FakeProduct & { sellerId?: string; sellerName?: string }
                    if ('sellerId' in legacyProduct || 'sellerName' in legacyProduct) {
                        delete legacyProduct.sellerId
                        delete legacyProduct.sellerName
                        changed = true
                    }
                }
                for (const seedUser of SEED_USERS) {
                    if (!existing.has(seedUser.email.toLowerCase())) {
                        db.users.push({ ...seedUser })
                        changed = true
                    }
                }
                const retiredCategoryIds = new Set(['cat-dashboard', 'cat-landing-page', 'cat-blog', 'cat-education', 'cat-web-app'])
                const keptCategories = db.categories.filter((category) => !retiredCategoryIds.has(category.id))
                if (keptCategories.length !== db.categories.length) changed = true
                db.categories = keptCategories
                for (const category of SEED_CATEGORIES) {
                    const index = db.categories.findIndex((item) => item.id === category.id)
                    if (index < 0) {
                        db.categories.push({ ...category })
                        changed = true
                    } else if (db.categories[index].name !== category.name || db.categories[index].slug !== category.slug || db.categories[index].description !== category.description || db.categories[index].icon !== category.icon || db.categories[index].image !== category.image) {
                        db.categories[index] = { ...category }
                        changed = true
                    }
                }
                const categoryMigration: Record<string, string> = {
                    'cat-dashboard': 'cat-web-app',
                    'cat-landing-page': 'cat-website',
                    'cat-blog': 'cat-website',
                    'cat-education': 'cat-web-app',
                }
                const categoryById = new Map(SEED_CATEGORIES.map((category) => [category.id, category]))
                for (const product of db.products) {
                    let targetId = product.categoryId ? categoryMigration[product.categoryId] ?? product.categoryId : undefined
                    if (!targetId) {
                        const oldCategory = product.category.toLocaleLowerCase()
                        if (oldCategory === 'dashboard' || oldCategory === 'giáo dục') targetId = 'cat-web-app'
                        else if (oldCategory === 'landing page' || oldCategory === 'blog & tin tức') targetId = 'cat-website'
                        else if (oldCategory === 'quản lý') targetId = 'cat-management'
                        else if (oldCategory === 'thương mại điện tử') targetId = 'cat-ecommerce'
                    }
                    const category = targetId ? categoryById.get(targetId) : undefined
                    if (category && (product.categoryId !== category.id || product.category !== category.name)) {
                        product.categoryId = category.id
                        product.category = category.name
                        changed = true
                    }
                }
                for (const product of SEED_PRODUCTS) {
                    const idx = db.products.findIndex((p) => p.id === product.id)
                    if (idx < 0) {
                        db.products.push({ ...product })
                        changed = true
                    } else {
                        db.products[idx] = { ...db.products[idx], ...product }
                        changed = true
                    }
                }
                if (changed) saveDb(db)
            }
        }
    } catch {
        db = null
    }
    if (!db) {
        db = seedDb()
        saveDb(db)
    }
    return db
}

export function nextId(db: FakeDb, prefix: string): string {
    db.seq += 1
    return `${prefix}-${db.seq}-${Date.now().toString(36)}`
}
