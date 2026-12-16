import { Link } from 'react-router-dom'
import type { Product } from '../../libs/types'

interface FeaturedSectionProps {
    products?: Product[]
    status?: 'idle' | 'loading' | 'succeeded' | 'failed'
    error?: string | null
    onRetry?: () => void
}

function formatPrice(product: Product): string {
    return `${(product.salePrice ?? product.price).toLocaleString('vi-VN')}đ`
}

function ProductImage({ product, className }: { product: Product; className: string }) {
    const src = product.spotlightImage ?? product.thumbnail
    if (src) {
        return <img src={src} alt={product.title} className={className} loading="lazy" />
    }
    return <div className={`${className} spotlight-slot__placeholder`} aria-hidden="true" />
}

function HeroSlot({ product }: { product: Product }) {
    return (
        <div className="spotlight-slot spotlight-slot--hero">
            <ProductImage product={product} className="spotlight-slot__bg" />
            <div className="spotlight-slot__overlay"></div>
            <div className="spotlight-slot__badge">
                <span className="spotlight-dot"></span> BEST SELLER #1
            </div>
            <div className="spotlight-slot__content">
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <div className="spotlight-slot__price">Từ <strong>{formatPrice(product)}</strong></div>
                <Link to={`/products/${product.id}`} className="spotlight-btn">Mua ngay →</Link>
            </div>
        </div>
    )
}

function BottomLeftSlot({ product }: { product: Product }) {
    return (
        <Link to={`/products/${product.id}`} className="spotlight-slot spotlight-slot--bottom-left">
            <ProductImage product={product} className="spotlight-slot__bg spotlight-slot__bg--right" />
            <div className="spotlight-slot__overlay spotlight-slot__overlay--left"></div>
            <div className="spotlight-slot__badge spotlight-slot__badge--ai">
                {product.category}
            </div>
            <div className="spotlight-slot__content">
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <div className="spotlight-slot__price spotlight-slot__price--yellow">Từ <strong>{formatPrice(product)}</strong></div>
            </div>
        </Link>
    )
}

function SquareSlot({ product, position }: { product: Product; position: 1 | 2 }) {
    return (
        <Link to={`/products/${product.id}`} className={`spotlight-slot spotlight-slot--square-${position}`}>
            <ProductImage product={product} className="spotlight-slot__bg" />
            <div className="spotlight-slot__overlay spotlight-slot__overlay--square"></div>
            <div className="spotlight-slot__content">
                <h3>{product.title}</h3>
                <div className="spotlight-slot__price spotlight-slot__price--yellow">{formatPrice(product)}</div>
            </div>
        </Link>
    )
}

function VideoSlot({ product }: { product: Product }) {
    const toggleSound = (event: React.MouseEvent<HTMLVideoElement>) => {
        event.currentTarget.muted = !event.currentTarget.muted
    }

    return (
        <div className="spotlight-slot spotlight-slot--video-large">
            {product.previewVideo ? (
                <video
                    className="spotlight-slot__video"
                    src={product.previewVideo}
                    autoPlay
                    loop
                    muted
                    playsInline
                    onClick={toggleSound}
                    title="Bấm để bật/tắt tiếng"
                />
            ) : (
                <ProductImage product={product} className="spotlight-slot__video" />
            )}
            <div className="spotlight-slot__overlay spotlight-slot__overlay--video"></div>
            {product.videoUrl ? (
                <a
                    href={product.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spotlight-badge-video spotlight-badge-video--link"
                    title="Mở video gốc trong tab mới"
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                    Video
                </a>
            ) : (
                <span className="spotlight-badge-video" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                    Video
                </span>
            )}
            <div className="spotlight-slot__content">
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <div className="spotlight-slot__bottom-row">
                    <span className="spotlight-slot__price spotlight-slot__price--yellow">{formatPrice(product)}</span>
                    <Link to={`/products/${product.id}`} className="spotlight-btn spotlight-btn--outline">Khám phá →</Link>
                </div>
            </div>
        </div>
    )
}

function FeaturedSection({ products = [], status = 'succeeded', error, onRetry }: FeaturedSectionProps) {
    const [hero, bottomLeft, square1, square2, video] = products

    let body
    if (status === 'loading' || status === 'idle') {
        body = <div className="loading"><span className="loading__spinner" />Đang tải sản phẩm nổi bật...</div>
    } else if (status === 'failed') {
        body = (
            <div className="catalog-empty">
                <p>{error ?? 'Không tải được sản phẩm nổi bật'}</p>
                {onRetry && <button type="button" onClick={onRetry}>Thử lại</button>}
            </div>
        )
    } else if (products.length === 0) {
        body = <p className="home-message">Sản phẩm nổi bật sẽ được cập nhật tại đây.</p>
    } else {
        body = (
            <div className="spotlight-bento-container">
                <div className="spotlight-column spotlight-column--left">
                    {hero && <HeroSlot product={hero} />}
                    {bottomLeft && <BottomLeftSlot product={bottomLeft} />}
                </div>

                <div className="spotlight-column spotlight-column--right">
                    {(square1 || square2) && (
                        <div className="spotlight-top-mini-row">
                            {square1 && <SquareSlot product={square1} position={1} />}
                            {square2 && <SquareSlot product={square2} position={2} />}
                        </div>
                    )}
                    {video && <VideoSlot product={video} />}
                </div>
            </div>
        )
    }

    return (
        <section className="home-section home-featured">
            <div className="home-section__heading home-featured-heading">
                <div>
                    <span className="home-section__eyebrow">SPOTLIGHT</span>
                    <h2>Siêu phẩm <span>đáng mua nhất</span></h2>
                </div>
                <Link className="home-category-all" to="/products">
                    Xem tất cả <span aria-hidden="true">→</span>
                </Link>
            </div>
            {body}
        </section>
    )
}

export default FeaturedSection
