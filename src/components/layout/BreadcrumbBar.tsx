import { Link, useLocation } from 'react-router-dom'
import { useAppSelector } from '../../app/hook'
import { useTranslation } from '../../libs/i18n'

interface BreadcrumbItem {
    label: string
    path?: string
}

function BreadcrumbBar() {
    const { pathname } = useLocation()
    const productDetail = useAppSelector((state) => state.products.detail)
    const { t } = useTranslation()

    if (pathname === '/') return null

    let items: BreadcrumbItem[] = []

    if (pathname === '/products') {
        items = [{ label: t('bc_products') }]
    } else if (pathname.startsWith('/products/')) {
        items = [
            { label: t('bc_products'), path: '/products' },
            { label: productDetail?.title || t('bc_product_detail') }
        ]
    } else if (pathname === '/cart') {
        items = [{ label: t('bc_cart') }]
    } else if (pathname === '/checkout') {
        items = [
            { label: t('bc_cart'), path: '/cart' },
            { label: t('bc_checkout') }
        ]
    } else if (pathname === '/favorites') {
        items = [{ label: t('bc_favorites') }]
    } else if (pathname === '/profile') {
        items = [{ label: t('bc_profile') }]
    } else if (pathname.startsWith('/orders/')) {
        items = [
            { label: t('bc_profile'), path: '/profile' },
            { label: t('bc_orders') }
        ]
    } else if (pathname === '/chinh-sach') {
        items = [{ label: t('bc_policy') }]
    } else {
        items = [{ label: t('bc_page') }]
    }

    return (
        <nav className="breadcrumb-bar" aria-label="Breadcrumb">
            <div className="breadcrumb-container">
                <Link to="/" className="breadcrumb-home">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                    <span>{t('bc_home')}</span>
                </Link>

                {items.map((item, index) => {
                    const isLast = index === items.length - 1
                    return (
                        <span key={index} className="breadcrumb-step">
                            <span className="breadcrumb-separator">/</span>
                            {isLast || !item.path ? (
                                <span className="breadcrumb-current">{item.label}</span>
                            ) : (
                                <Link to={item.path} className="breadcrumb-link">{item.label}</Link>
                            )}
                        </span>
                    )
                })}
            </div>
        </nav>
    )
}

export default BreadcrumbBar
