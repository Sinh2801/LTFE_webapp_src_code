import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hook'
import { signOut } from '../../app/slices/authSlice'
import UserAvatar from '../common/UserAvatar'
import AvatarPicker from '../profile/AvatarPicker'
import '../../styles/drawer.css'

type IconName = 'home' | 'lock' | 'settings' | 'library' | 'orders' | 'heart' | 'cart' | 'shield' | 'support'

const ICON_PATHS: Record<IconName, ReactNode> = {
    home: <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10" />,
    lock: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
    library: <><path d="M4 4h12a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2z" /><path d="M8 8h6M8 12h6" /></>,
    orders: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
    heart: <path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z" />,
    cart: <><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 8H6" /><circle cx="10" cy="20" r="1.2" /><circle cx="18" cy="20" r="1.2" /></>,
    shield: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />,
    support: <path d="M4 5h16v11H8l-4 4z" />,
}

interface MenuItem {
    key: string
    label: string
    icon: IconName
    path: string
    tab?: string
    count?: number
}

interface MenuGroup {
    title: string
    items: MenuItem[]
}

interface AccountDrawerProps {
    open: boolean
    onClose: () => void
}

function AccountDrawer({ open, onClose }: AccountDrawerProps) {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { pathname, search } = useLocation()
    const user = useAppSelector((state) => state.auth.user)
    const libraryCount = useAppSelector((state) => state.library.items.length)
    const orderCount = useAppSelector((state) => state.orders.orders.length)
    const favoriteCount = useAppSelector((state) => state.favorites.items.length)
    const cartCount = useAppSelector((state) => state.cart.items.length)
    const openTickets = useAppSelector((state) => state.warranty.tickets.filter((ticket) => ticket.status !== 'resolved').length)
    const closeRef = useRef<HTMLButtonElement>(null)
    const [avatarOpen, setAvatarOpen] = useState(false)

    useEffect(() => {
        if (!open) setAvatarOpen(false)
    }, [open])

    useEffect(() => {
        if (!open) return
        const previous = document.activeElement as HTMLElement | null
        const bodyOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        closeRef.current?.focus()

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleKeyDown)

        return () => {
            document.body.style.overflow = bodyOverflow
            window.removeEventListener('keydown', handleKeyDown)
            previous?.focus?.()
        }
    }, [open, onClose])

    if (!user) return null

    const currentTab = new URLSearchParams(search).get('tab') ?? 'thong-tin'

    function isCurrent(item: MenuItem): boolean {
        if (item.tab) return pathname === item.path && currentTab === item.tab
        return pathname === item.path
    }

    const groups: MenuGroup[] = [
        {
            title: 'Tài khoản',
            items: [
                { key: 'overview', label: 'Tổng quan', icon: 'home', path: '/profile', tab: 'thong-tin' },
                { key: 'password', label: 'Đổi mật khẩu', icon: 'lock', path: '/profile', tab: 'mat-khau' },
                { key: 'settings', label: 'Cài đặt', icon: 'settings', path: '/profile', tab: 'cai-dat' },
            ],
        },
        {
            title: 'Mua sắm',
            items: [
                { key: 'library', label: 'Mã nguồn đã mua', icon: 'library', path: '/profile', tab: 'da-mua', count: libraryCount },
                { key: 'orders', label: 'Đơn hàng', icon: 'orders', path: '/profile', tab: 'don-hang', count: orderCount },
                { key: 'favorites', label: 'Yêu thích', icon: 'heart', path: '/favorites', count: favoriteCount },
                { key: 'cart', label: 'Giỏ hàng', icon: 'cart', path: '/cart', count: cartCount },
            ],
        },
        {
            title: 'Hỗ trợ',
            items: [
                { key: 'warranty', label: 'Bảo hành', icon: 'shield', path: '/profile', tab: 'bao-hanh', count: openTickets },
                { key: 'contact', label: 'Liên hệ', icon: 'support', path: '/lien-he' },
            ],
        },
    ]

    async function handleSignOut() {
        onClose()
        await dispatch(signOut())
        navigate('/')
    }

    return createPortal(
        <>
            <div className={`account-drawer-backdrop ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
            <aside
                id="account-drawer"
                className={`account-drawer ${open ? 'is-open' : ''}`}
                role="dialog"
                aria-modal="true"
                aria-label="Menu tài khoản"
                aria-hidden={!open}
                inert={!open}
            >
                <div className="account-drawer__head">
                    <UserAvatar user={user} size={52} />
                    <div className="account-drawer__who">
                        <strong>{user.fullName}</strong>
                        <span>{user.email}</span>
                    </div>
                    <button ref={closeRef} type="button" className="account-drawer__close" onClick={onClose} aria-label="Đóng menu">×</button>
                </div>

                <div className="account-drawer__avatar-box">
                    <button
                        type="button"
                        className="account-drawer__avatar-toggle"
                        aria-expanded={avatarOpen}
                        aria-controls="account-drawer-avatar"
                        onClick={() => setAvatarOpen((value) => !value)}
                    >
                        <span>Đổi ảnh đại diện</span>
                        <span className="account-drawer__avatar-sign" aria-hidden="true">{avatarOpen ? '−' : '+'}</span>
                    </button>
                    {avatarOpen && (
                        <div id="account-drawer-avatar" className="account-drawer__avatar-panel">
                            <AvatarPicker compact />
                        </div>
                    )}
                </div>

                <nav className="account-drawer__body" aria-label="Danh mục tài khoản">
                    {groups.map((group) => (
                        <section className="account-drawer__group" key={group.title}>
                            <h3>{group.title}</h3>
                            {group.items.map((item) => {
                                const current = isCurrent(item)
                                return (
                                    <Link
                                        key={item.key}
                                        to={item.tab ? `${item.path}?tab=${item.tab}` : item.path}
                                        className={`account-drawer__link ${current ? 'is-current' : ''}`}
                                        aria-current={current ? 'page' : undefined}
                                        onClick={onClose}
                                    >
                                        <span className="account-drawer__icon">
                                            <svg viewBox="0 0 24 24" aria-hidden="true">{ICON_PATHS[item.icon]}</svg>
                                        </span>
                                        <span className="account-drawer__label">{item.label}</span>
                                        {item.count !== undefined && item.count > 0 && <span className="account-drawer__count">{item.count}</span>}
                                    </Link>
                                )
                            })}
                        </section>
                    ))}
                </nav>

                <div className="account-drawer__foot">
                    <button type="button" className="btn-danger account-drawer__logout" onClick={handleSignOut}>Đăng xuất</button>
                </div>
            </aside>
        </>,
        document.body,
    )
}

export default AccountDrawer
