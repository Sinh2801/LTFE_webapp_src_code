import { effectivePrice } from './format'
import type { PaginatedResult, Product, ProductQuery } from './types'

export const API_SERVER_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
export const API_URL = API_SERVER_URL
export const PRODUCTS_URL = `${API_SERVER_URL}/products`
export const CHAT_URL = `${API_SERVER_URL}/chat`

export function productUrl(id: string): string {
    return `${PRODUCTS_URL}/${encodeURIComponent(id)}`
}

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export function requestStatus(loading: boolean, error: string | null): RequestStatus {
    if (loading) return 'loading'
    if (error) return 'failed'
    return 'succeeded'
}

export function normalizeText(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .toLowerCase()
        .trim()
}

function slugify(value: string): string {
    return normalizeText(value).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function matchesCategory(product: Product, value: string): boolean {
    return product.categoryId === value
        || normalizeText(product.category) === normalizeText(value)
        || slugify(product.category) === slugify(value)
}

const isDiscounted = (product: Product): boolean => product.salePrice != null && product.salePrice < product.price

const SORTERS: Record<string, (a: Product, b: Product) => number> = {
    newest: (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
    popular: (a, b) => b.downloads - a.downloads,
    'best-selling': (a, b) => b.downloads - a.downloads,
    rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
    price_asc: (a, b) => effectivePrice(a) - effectivePrice(b),
    'price-asc': (a, b) => effectivePrice(a) - effectivePrice(b),
    price_desc: (a, b) => effectivePrice(b) - effectivePrice(a),
    'price-desc': (a, b) => effectivePrice(b) - effectivePrice(a),
    name_asc: (a, b) => normalizeText(a.title).localeCompare(normalizeText(b.title)),
}

export function queryProducts(all: Product[], query: ProductQuery): PaginatedResult<Product> {
    const page = Math.max(1, query.page ?? 1)
    const limit = Math.min(Math.max(1, query.limit ?? 9), 100)
    const keyword = normalizeText(query.q ?? '')
    const tech = normalizeText(query.tech ?? '')
    const category = query.category ?? ''
    const minPrice = query.minPrice
    const maxPrice = query.maxPrice
    const minRating = query.rating
    const onSale = query.onSale
    const featured = query.featured
    const sort = query.sort ?? 'newest'

    let items = all.filter((product) => product.status === 'approved')

    if (keyword) {
        items = items.filter((product) =>
            normalizeText([product.title, product.description, product.code, product.category, ...product.features, ...product.technologies].join(' ')).includes(keyword)
        )
    }
    if (category) items = items.filter((product) => matchesCategory(product, category))
    if (tech) items = items.filter((product) => product.technologies.some((item) => normalizeText(item).includes(tech)))
    if (minPrice !== undefined) items = items.filter((product) => effectivePrice(product) >= minPrice)
    if (maxPrice !== undefined) items = items.filter((product) => effectivePrice(product) <= maxPrice)
    if (minRating !== undefined) items = items.filter((product) => (product.rating ?? 0) >= minRating)
    if (onSale !== undefined) items = items.filter((product) => isDiscounted(product) === onSale)
    if (featured !== undefined) items = items.filter((product) => Boolean(product.featured) === featured)

    items = [...items].sort(SORTERS[sort] ?? SORTERS.newest)

    const total = items.length
    return {
        items: items.slice((page - 1) * limit, page * limit),
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
    }
}

