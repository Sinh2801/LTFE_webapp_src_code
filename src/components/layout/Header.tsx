import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAppSelector } from '../../app/hook'
import sourceCodeLogo from '../../assets/sourcecode-logo.png'
import { preferences, usePreferences } from '../../hooks/usePreferences'
import { effectivePrice, formatPrice } from '../../libs/format'
import { PRODUCTS_URL, queryProducts } from '../../libs/productApi'
import type { Product } from '../../libs/types'
import { useToast } from '../common/Toast'
import AccountDrawer from './AccountDrawer'
import UserAvatar from '../common/UserAvatar'

function LanguageFlag({ language }: { language: 'vi' | 'en' }) {
    if (language === 'vi') {
        return (
            <svg className="language-flag" viewBox="0 0 18 12" aria-hidden="true">
                <rect width="18" height="12" fill="#da251d" />
                <path d="m9 2 .9 2.8h3l-2.4 1.7.9 2.8L9 7.6l-2.4 1.7.9-2.8L5.1 4.8h3z" fill="#ff0" />
            </svg>
        )
    }

    return (
        <svg className="language-flag" viewBox="0 0 18 12" aria-hidden="true">
            <rect width="18" height="12" fill="#012169" />
            <path d="m0 0 18 12M18 0 0 12" stroke="#fff" strokeWidth="3" />
            <path d="m0 0 18 12M18 0 0 12" stroke="#c8102e" strokeWidth="1.2" />
            <path d="M9 0v12M0 6h18" stroke="#fff" strokeWidth="4" />
            <path d="M9 0v12M0 6h18" stroke="#c8102e" strokeWidth="2" />
        </svg>
    )
}

function Header() {
    const navigate = useNavigate()
    const location = useLocation()
    const user = useAppSelector((state) => state.auth.user)
    const cartCount = useAppSelector((state) => state.cart.items.length)
    const { language, theme } = usePreferences()
    const { showToast } = useToast()
    const [languageOpen, setLanguageOpen] = useState(false)
    const [drawerOpen, setDrawerOpen] = useState(false)
    const [searchText, setSearchText] = useState(() =>
        location.pathname === '/products' ? new URLSearchParams(location.search).get('q') ?? '' : ''
    )
    const [suggestions, setSuggestions] = useState<Product[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [isSearching, setIsSearching] = useState(false)
    const searchWrapRef = useRef<HTMLFormElement>(null)
    const darkMode = theme === 'dark'
    const closeDrawer = useCallback(() => setDrawerOpen(false), [])

    useEffect(() => {
        setDrawerOpen(false)
        setShowSuggestions(false)
    }, [location.pathname, location.search])

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchWrapRef.current && !searchWrapRef.current.contains(event.target as Node)) {
                setShowSuggestions(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    useEffect(() => {
        const keyword = searchText.trim()
        if (!keyword) return

        let cancelled = false
        const controller = new AbortController()
        const timer = window.setTimeout(async () => {
            try {
                const res = await fetch(PRODUCTS_URL, { signal: controller.signal })
                if (!res.ok) throw new Error('Không thể tải sản phẩm')
                const products: Product[] = await res.json()
                const result = queryProducts(products, { q: keyword, limit: 5 })
                if (!cancelled) {
                    setSuggestions(result.items)
                }
            } catch {
                if (!cancelled) {
                    setSuggestions([])
                }
            } finally {
                if (!cancelled) {
                    setIsSearching(false)
                }
            }
        }, 300)

        return () => {
            cancelled = true
            controller.abort()
            window.clearTimeout(timer)
        }
    }, [searchText])

    function handleSearchChange(value: string) {
        setSearchText(value)
        if (!value.trim()) {
            setSuggestions([])
            setShowSuggestions(false)
            setIsSearching(false)
            return
        }
        setShowSuggestions(true)
        setIsSearching(true)
    }

    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const query = searchText.trim()
        setShowSuggestions(false)
        navigate(query ? `/products?q=${encodeURIComponent(query)}` : '/products')
    }

    return (
        <header className="site-header">
            <div className="header-container">
                <Link to="/" className="brand">
                    <img className="brand-logo" src={sourceCodeLogo} alt="" />
                    <span>SourceCode<span className="brand-accent">TST</span></span>
                </Link>

                <nav className="main-nav">
                    <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : undefined}>Trang chủ</NavLink>
                    <NavLink to="/products" className={({ isActive }) => isActive ? 'active' : undefined}>Sản phẩm</NavLink>
                    <NavLink to="/chinh-sach" className={({ isActive }) => isActive ? 'active' : undefined}>Chính sách</NavLink>
                    <NavLink to="/gioi-thieu" className={({ isActive }) => isActive ? 'active' : undefined}>Giới thiệu</NavLink>
                    <NavLink to="/lien-he" className={({ isActive }) => isActive ? 'active' : undefined}>Liên hệ</NavLink>
                </nav>

                <form className="header-search-wrap" ref={searchWrapRef} onSubmit={handleSearch}>
                    <input
                        className="header-search"
                        type="search"
                        name="q"
                        aria-label="Tìm kiếm mã nguồn"
                        placeholder="Tìm kiếm"
                        autoComplete="off"
                        value={searchText}
                        onChange={(event) => handleSearchChange(event.target.value)}
                        onFocus={() => {
                            if (searchText.trim()) setShowSuggestions(true)
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'Escape') setShowSuggestions(false)
                        }}
                    />
                    <button className="header-search-submit" type="submit" aria-label="Tìm kiếm">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="10.8" cy="10.8" r="6.5" />
                            <path d="m16 16 4.5 4.5" />
                        </svg>
                    </button>
                    {showSuggestions && searchText.trim() !== '' && (
                        <div className="header-search-dropdown" role="listbox" aria-label="Gợi ý tìm kiếm">
                            {isSearching ? (
                                <div className="header-search-empty">Đang tìm kiếm...</div>
                            ) : suggestions.length > 0 ? (
                                <>
                                    {suggestions.map((product) => (
                                        <Link
                                            key={product.id}
                                            to={`/products/${product.id}`}
                                            className="header-search-item"
                                            onClick={() => setShowSuggestions(false)}
                                        >
                                            {product.thumbnail ? (
                                                <img
                                                    className="header-search-thumb"
                                                    src={product.thumbnail}
                                                    alt={product.title}
                                                />
                                            ) : (
                                                <div className="header-search-thumb header-search-thumb--empty">Code</div>
                                            )}
                                            <div className="header-search-info">
                                                <span className="header-search-title">{product.title}</span>
                                                <span className="header-search-price">
                                                    {formatPrice(effectivePrice(product))}
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                    <button type="submit" className="header-search-all">
                                        Xem tất cả kết quả cho "{searchText.trim()}"
                                    </button>
                                </>
                            ) : (
                                <div className="header-search-empty">Không tìm thấy mã nguồn phù hợp</div>
                            )}
                        </div>
                    )}
                </form>

                <div className="header-actions">
                    <Link to="/favorites" className="favorite-button" aria-label="Sản phẩm yêu thích">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z" />
                        </svg>
                    </Link>
                    <Link to="/cart" className="cart-button" aria-label="Giỏ hàng">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 8H6" />
                            <circle cx="10" cy="20" r="1.2" />
                            <circle cx="18" cy="20" r="1.2" />
                        </svg>
                        <span className="cart-count">{cartCount}</span>
                    </Link>
                    <div className="language-picker">
                        <button
                            type="button"
                            className="language-trigger"
                            aria-label="Chọn ngôn ngữ"
                            aria-haspopup="menu"
                            aria-expanded={languageOpen}
                            onClick={() => setLanguageOpen((open) => !open)}
                        >
                            <LanguageFlag language={language} />
                            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4" /></svg>
                        </button>
                        {languageOpen && (
                            <div className="language-menu" role="menu">
                                <button type="button" role="menuitemradio" aria-checked={true} onClick={() => { preferences.setLanguage('vi'); setLanguageOpen(false) }}>
                                    <LanguageFlag language="vi" /> Tiếng Việt
                                </button>
                                <button type="button" role="menuitemradio" aria-checked={false} onClick={() => { setLanguageOpen(false); showToast('Tính năng chuyển đổi sang Tiếng Anh sắp ra mắt!', 'info') }}>
                                    <LanguageFlag language="en" /> English
                                </button>
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        className="theme-toggle"
                        aria-label={darkMode ? 'Bật giao diện sáng' : 'Bật giao diện tối'}
                        title={darkMode ? 'Giao diện sáng' : 'Giao diện tối'}
                        onClick={() => preferences.setTheme(darkMode ? 'light' : 'dark')}
                    >
                        {darkMode ? (
                            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
                        ) : (
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.6 8.6 0 1 0 20.5 15.2Z" /></svg>
                        )}
                    </button>
                    {user ? (
                        <button
                            type="button"
                            className="profile-button profile-button--user"
                            aria-label={`Tài khoản: ${user.fullName}`}
                            aria-haspopup="dialog"
                            aria-controls="account-drawer"
                            aria-expanded={drawerOpen}
                            onClick={() => setDrawerOpen(true)}
                        >
                            <UserAvatar user={user} size={38} />
                        </button>
                    ) : (
                        <Link to="/login" className="profile-button" aria-label="Đăng nhập">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="12" cy="8" r="3.5" />
                                <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
                            </svg>
                        </Link>
                    )}
                </div>
            </div>
            {user && <AccountDrawer open={drawerOpen} onClose={closeDrawer} />}
        </header>
    );
}

export default Header;
