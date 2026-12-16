import { useEffect, useMemo, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hook'
import { fetchCategories } from '../app/slices/categorySlice'
import useAPI from '../hooks/useAPI'
import { PRODUCTS_URL, queryProducts, requestStatus } from '../libs/productApi'
import type { Product } from '../libs/types'
import CategoryGrid from '../components/home/CategoryGrid'
import TechMarquee from '../components/home/TechMarquee'
import CustomerReviews from '../components/home/CustomerReviews'
import FeaturedSection from '../components/home/FeaturedSection'
import Hero from '../components/home/Hero'
import HowItWorks from '../components/home/HowItWorks'
import StoreBanner from '../components/home/StoreBanner'
import ProductCard from '../components/common/ProductCard'
import { Link } from 'react-router-dom'
import blogMainImg from '../assets/blog-thumb-main.png'
import blogImg1 from '../assets/blog-thumb-1.png'
import blogImg2 from '../assets/blog-thumb-2.png'
import blogImg3 from '../assets/blog-thumb-3.png'

interface TechArticle {
    id: string
    tag: string
    date: string
    title: string
    summary: string
    image: string
    imageAlt: string
    paragraphs: string[]
    actionLabel: string
    actionTo: string
}

const TECH_ARTICLES: TechArticle[] = [
    {
        id: 'react-vs-nextjs',
        tag: 'TƯ VẤN',
        date: '11/10/2026',
        title: 'React hay Next.js: đâu là lựa chọn tối ưu cho dự án web 2026?',
        summary: 'Phân tích ưu nhược điểm, hiệu năng SEO và khả năng mở rộng của hai nền tảng công nghệ phổ biến nhất hiện nay.',
        image: blogMainImg,
        imageAlt: 'Kinh nghiệm chọn mã nguồn',
        paragraphs: [
            'React (kết hợp Vite) phù hợp cho các đồ án môn học, trang quản trị nội bộ, dashboard hoặc web app cần tốc độ phản hồi nhanh ở phía trình duyệt và cấu trúc gọn nhẹ.',
            'Trong khi đó, Next.js mạnh về Render phía server (SSR/SSG) và tối ưu SEO cho sàn thương mại điện tử lớn, blog tin tức hoặc website doanh nghiệp cần lên top tìm kiếm Google.',
            'Nếu bạn ưu tiên dễ cài đặt, dễ tùy chỉnh giao diện và triển khai nhanh thì React + TypeScript là lựa chọn rất hợp lý; còn nếu làm web bán hàng quy mô lớn cần SEO mạnh thì nên cân nhắc Next.js.',
        ],
        actionLabel: 'Xem mã nguồn React',
        actionTo: '/products?tech=React',
    },
    {
        id: 'seven-criteria',
        tag: 'KINH NGHIỆM',
        date: '11/10/2026',
        title: '7 tiêu chí cần kiểm tra trước khi mua một bộ Source Code',
        summary: 'Danh sách các điểm quan trọng giúp bạn chọn đúng mã nguồn sạch, dễ chạy và ít lỗi phát sinh.',
        image: blogImg1,
        imageAlt: '7 tiêu chí cần kiểm tra trước khi mua source code',
        paragraphs: [
            'Trước khi quyết định mua mã nguồn, bạn nên kiểm tra kỹ phiên bản thư viện/framework, cấu trúc thư mục có rõ ràng không và có file README hướng dẫn từng bước chạy hay không.',
            'Ngoài ra, hãy xem trước video hoặc bản demo trực tiếp để chắc chắn các luồng chính như đăng nhập, giỏ hàng, tìm kiếm và giao diện trên điện thoại hoạt động ổn định.',
            'Đừng quên kiểm tra chính sách bảo hành và hỗ trợ cài đặt sau mua để yên tâm khi gặp lỗi môi trường trên máy cá nhân.',
        ],
        actionLabel: 'Xem chính sách bảo hành',
        actionTo: '/chinh-sach#bao-hanh',
    },
    {
        id: 'spring-vs-node',
        tag: 'KIẾN THỨC',
        date: '11/10/2026',
        title: 'Java Spring Boot hay Node.js: Nên chọn công nghệ nào để xây dựng Backend?',
        summary: 'So sánh nhanh hai hướng làm API phổ biến dựa trên quy mô hệ thống và thế mạnh ngôn ngữ.',
        image: blogImg2,
        imageAlt: 'Java Spring Boot hay Node.js',
        paragraphs: [
            'Node.js (Express/NestJS) dùng chung ngôn ngữ JavaScript/TypeScript với Frontend nên tốc độ phát triển nhanh, dễ chia sẻ kiểu dữ liệu và rất tiện cho các dự án thời gian thực hoặc đồ án fullstack.',
            'Java Spring Boot lại nổi bật nhờ cấu trúc chặt chẽ, bảo mật tốt, xử lý giao dịch lớn ổn định và rất được ưa chuộng trong các hệ thống doanh nghiệp, ngân hàng hoặc phần mềm quản lý.',
            'Tùy nền tảng bạn quen thuộc và yêu cầu đồ án, bạn có thể chọn Node.js để ra sản phẩm nhanh hoặc Spring Boot khi cần kiến trúc chuẩn doanh nghiệp.',
        ],
        actionLabel: 'Xem mã nguồn Node.js',
        actionTo: '/products?tech=Node.js',
    },
    {
        id: 'deploy-hosting',
        tag: 'HƯỚNG DẪN',
        date: '11/10/2026',
        title: 'Hướng dẫn cài đặt và triển khai Website từ Source Code lên Hosting',
        summary: 'Các bước cơ bản từ giải nén mã nguồn, cài đặt package đến cấu hình biến môi trường và build.',
        image: blogImg3,
        imageAlt: 'Hướng dẫn cài đặt và triển khai website lên hosting',
        paragraphs: [
            'Bước 1: Giải nén file tải về, mở thư mục dự án bằng VS Code hoặc WebStorm và đọc kỹ tệp README đi kèm.',
            'Bước 2: Chạy npm install để cài đặt các thư viện cần thiết, kiểm tra file .env mẫu (nếu dự án có kết nối API hoặc cơ sở dữ liệu) rồi chạy thử ở localhost.',
            'Bước 3: Sau khi chạy ổn định, dùng lệnh npm run build để đóng gói thư mục dist và đưa lên Vercel, Netlify hoặc hosting cá nhân.',
        ],
        actionLabel: 'Xem hướng dẫn cài đặt',
        actionTo: '/chinh-sach#huong-dan-cai-dat',
    },
]

function HomePage() {
    const dispatch = useAppDispatch()
    const categories = useAppSelector((state) => state.categories)
    const catalog = useAPI<Product[]>(PRODUCTS_URL)
    const featuredProducts = useMemo(
        () => queryProducts(catalog.data ?? [], { featured: true, limit: 6, sort: 'popular' }).items,
        [catalog.data]
    )
    useEffect(() => { document.title = 'Trang Chủ | SourceCodeTST' }, [])
    const latestProducts = useMemo(
        () => queryProducts(catalog.data ?? [], { page: 1, limit: 12, sort: 'newest' }).items,
        [catalog.data]
    )
    const featuredStatus = requestStatus(catalog.loading, catalog.error)
    const latestStatus = featuredStatus
    const latestSliderRef = useRef<HTMLDivElement>(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(true)
    const [selectedArticle, setSelectedArticle] = useState<TechArticle | null>(null)

    useEffect(() => {
        if (!selectedArticle) return
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') setSelectedArticle(null)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [selectedArticle])

    function updateSliderButtons() {
        if (!latestSliderRef.current) return
        const { scrollLeft, scrollWidth, clientWidth } = latestSliderRef.current
        setCanScrollLeft(scrollLeft > 6)
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 6)
    }

    function scrollLatest(direction: 'left' | 'right') {
        if (!latestSliderRef.current) return
        const container = latestSliderRef.current
        const item = container.querySelector<HTMLElement>('.home-slider-item')
        const scrollAmount = item ? item.offsetWidth + 20 : 300
        container.scrollBy({
            left: direction === 'left' ? -scrollAmount : scrollAmount,
            behavior: 'smooth'
        })
    }

    useEffect(() => {
        dispatch(fetchCategories())
    }, [dispatch])

    useEffect(() => {
        updateSliderButtons()
    }, [latestProducts])

    return (
        <main className="home-page">
            <Hero />
            <CategoryGrid
                categories={categories.items}
                status={categories.status}
                error={categories.error}
                onRetry={() => dispatch(fetchCategories())}
            />
            <TechMarquee />
            <FeaturedSection
                products={featuredProducts}
                status={featuredStatus}
                error={catalog.error}
                onRetry={catalog.refetch}
            />
            <section className="home-section home-latest">
                <div className="home-section__heading home-latest-heading">
                    <div>
                        <span className="home-section__eyebrow">CẬP NHẬT MỖI TUẦN</span>
                        <h2>Mã nguồn <span>mới nhất</span></h2>
                    </div>
                    <Link className="home-category-all" to="/products?sort=newest">Xem tất cả <span aria-hidden="true">→</span></Link>
                </div>
                {latestStatus === 'loading' && <div className="loading"><span className="loading__spinner" />Đang cập nhật sản phẩm...</div>}
                {latestStatus === 'succeeded' && latestProducts.length > 0 && (
                    <div className="home-slider-container">
                        <button
                            type="button"
                            className={`home-slider-arrow home-slider-arrow--left ${!canScrollLeft ? 'is-disabled' : ''}`}
                            onClick={() => scrollLatest('left')}
                            disabled={!canScrollLeft}
                            aria-label="Sản phẩm trước"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="m15 18-6-6 6-6" />
                            </svg>
                        </button>
                        <div
                            className="home-slider-track"
                            ref={latestSliderRef}
                            onScroll={updateSliderButtons}
                        >
                            {latestProducts.map((product) => (
                                <div className="home-slider-item" key={product.id}>
                                    <ProductCard product={product} />
                                </div>
                            ))}
                        </div>
                        <button
                            type="button"
                            className={`home-slider-arrow home-slider-arrow--right ${!canScrollRight ? 'is-disabled' : ''}`}
                            onClick={() => scrollLatest('right')}
                            disabled={!canScrollRight}
                            aria-label="Sản phẩm tiếp theo"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="m9 6 6 6-6 6" />
                            </svg>
                        </button>
                    </div>
                )}
                {latestStatus === 'succeeded' && latestProducts.length === 0 && <p className="home-message">Sản phẩm mới sẽ được cập nhật tại đây.</p>}
            </section>
            <HowItWorks />
            <section className="home-section home-tech-corner" id="tin-tuc">
                <div className="home-section__heading home-tech-heading">
                    <div>
                        <span className="home-section__eyebrow">TIN CÔNG NGHỆ</span>
                        <h2>Góc <span>công nghệ</span></h2>
                    </div>
                    <Link className="home-category-all" to="/chinh-sach#huong-dan-cai-dat">
                        Xem hướng dẫn cài đặt <span aria-hidden="true">→</span>
                    </Link>
                </div>

                <div className="tech-corner-grid">
                    <article
                        className="tech-card-featured"
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedArticle(TECH_ARTICLES[0])}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault()
                                setSelectedArticle(TECH_ARTICLES[0])
                            }
                        }}
                    >
                        <img src={TECH_ARTICLES[0].image} alt={TECH_ARTICLES[0].imageAlt} className="tech-card-featured__bg" />
                        <div className="tech-card-featured__overlay"></div>
                        <div className="tech-card-featured__content">
                            <div className="tech-tag-row">
                                <span className="tech-badge tech-badge--yellow">{TECH_ARTICLES[0].tag}</span>
                                <time className="tech-date">{TECH_ARTICLES[0].date}</time>
                            </div>
                            <h3>{TECH_ARTICLES[0].title}</h3>
                            <p>{TECH_ARTICLES[0].summary}</p>
                        </div>
                    </article>

                    <div className="tech-side-list">
                        {TECH_ARTICLES.slice(1).map((article) => (
                            <article
                                key={article.id}
                                className="tech-card-side"
                                role="button"
                                tabIndex={0}
                                onClick={() => setSelectedArticle(article)}
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault()
                                        setSelectedArticle(article)
                                    }
                                }}
                            >
                                <div className="tech-card-side__thumb">
                                    <img src={article.image} alt={article.imageAlt} />
                                </div>
                                <div className="tech-card-side__body">
                                    <div className="tech-tag-row">
                                        <span className="tech-badge tech-badge--yellow">{article.tag}</span>
                                        <time className="tech-date">{article.date}</time>
                                    </div>
                                    <h4>{article.title}</h4>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
            {selectedArticle && (
                <div
                    className="tech-modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="tech-modal-title"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) setSelectedArticle(null)
                    }}
                >
                    <div className="tech-modal">
                        <button
                            type="button"
                            className="tech-modal__close"
                            aria-label="Đóng bài viết"
                            onClick={() => setSelectedArticle(null)}
                        >
                            ×
                        </button>
                        <div className="tech-modal__cover">
                            <img src={selectedArticle.image} alt={selectedArticle.imageAlt} />
                        </div>
                        <div className="tech-modal__body">
                            <div className="tech-tag-row">
                                <span className="tech-badge tech-badge--yellow">{selectedArticle.tag}</span>
                                <time className="tech-date">{selectedArticle.date}</time>
                            </div>
                            <h3 id="tech-modal-title">{selectedArticle.title}</h3>
                            <p className="tech-modal__summary">{selectedArticle.summary}</p>
                            <div className="tech-modal__content">
                                {selectedArticle.paragraphs.map((text, index) => (
                                    <p key={index}>{text}</p>
                                ))}
                            </div>
                            <div className="tech-modal__actions">
                                <Link
                                    to={selectedArticle.actionTo}
                                    className="btn-solid"
                                    onClick={() => setSelectedArticle(null)}
                                >
                                    {selectedArticle.actionLabel}
                                </Link>
                                <button
                                    type="button"
                                    className="btn-ghost"
                                    onClick={() => setSelectedArticle(null)}
                                >
                                    Đóng
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <CustomerReviews />
            <StoreBanner />
        </main>
    )
}

export default HomePage
