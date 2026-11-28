import { Link } from 'react-router-dom'
import { ArrowRight, Download, LifeBuoy, ShieldCheck } from 'lucide-react'

const STATS = [
    { label: 'Sản phẩm đã kiểm duyệt', value: '120+' },
    { label: 'Lượt tải xuống', value: '5.400+' },
    { label: 'Đánh giá trung bình', value: '4.8 / 5' },
    { label: 'Hỗ trợ bảo hành', value: '24/7' },
]

const FEATURES = [
    {
        title: 'Kiểm duyệt chặt chẽ',
        description:
            'Mọi sản phẩm đều được rà soát mã nguồn, cấu trúc thư mục và tài liệu cài đặt trước khi hiển thị công khai.',
        icon: ShieldCheck,
    },
    {
        title: 'Thư viện tải về trọn đời',
        description:
            'Sau khi thanh toán, mã nguồn được lưu ngay trong thư viện cá nhân để bạn tải lại và theo dõi phiên bản bất cứ lúc nào.',
        icon: Download,
    },
    {
        title: 'Bảo hành kỹ thuật minh bạch',
        description:
            'Gửi yêu cầu bảo hành hoặc hỗ trợ cài đặt trực tiếp trên hệ thống nếu mã nguồn phát sinh lỗi trong quá trình sử dụng.',
        icon: LifeBuoy,
    },
]

const STEPS = [
    {
        num: '01',
        title: 'Tìm kiếm & chọn mã nguồn',
        description:
            'Lọc sản phẩm theo danh mục, công nghệ, mức giá, đánh giá và xem trước bản demo trực tiếp.',
    },
    {
        num: '02',
        title: 'Đặt hàng & thanh toán nhanh',
        description:
            'Thêm vào giỏ hàng và hoàn tất thanh toán trực tiếp qua thẻ hoặc ví điện tử ngay trên hệ thống.',
    },
    {
        num: '03',
        title: 'Tải xuống & nhận bảo hành',
        description:
            'Truy cập Thư viện để tải mã nguồn ngay lập tức, để lại đánh giá hoặc gửi yêu cầu bảo hành khi cần.',
    },
]

export default function AboutPage() {
    return (
        <main className="about-page">
            <section className="about-hero">
                <div className="about-hero__inner">
                    <span className="about-eyebrow about-eyebrow--light">Về nền tảng của chúng tôi</span>
                    <h1 className="about-hero__title">
                        Kho mã nguồn <span className="about-accent">chất lượng cao</span> cho mọi dự án
                    </h1>
                    <p className="about-hero__desc">
                        Chúng tôi kết nối lập trình viên và khách hàng thông qua kho mã nguồn được kiểm duyệt kỹ lưỡng,
                        giao nhận tức thì qua thư viện cá nhân và có chính sách bảo hành rõ ràng.
                    </p>
                    <div className="about-hero__actions">
                        <Link to="/products" className="about-btn about-btn--coral">
                            Khám phá kho mã nguồn
                            <ArrowRight size={18} aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>

            <section className="about-stats" aria-label="Số liệu nổi bật">
                {STATS.map((item) => (
                    <div key={item.label} className="about-stat-card">
                        <div className="about-stat-card__value">{item.value}</div>
                        <div className="about-stat-card__label">{item.label}</div>
                    </div>
                ))}
            </section>

            <section className="about-section">
                <div className="about-heading about-heading--center">
                    <span className="about-eyebrow">Giá trị cốt lõi</span>
                    <h2>
                        Vì sao lập trình viên <span className="about-accent">tin chọn</span>?
                    </h2>
                    <p className="about-heading__sub">
                        Tối ưu thời gian xây dựng dự án với bộ mã nguồn sạch, dễ tùy biến và đầy đủ hỗ trợ sau mua.
                    </p>
                </div>

                <div className="about-values-grid">
                    {FEATURES.map(({ title, description, icon: Icon }) => (
                        <article key={title} className="about-value-card">
                            <div className="about-value-card__icon">
                                <Icon size={24} aria-hidden="true" />
                            </div>
                            <h3>{title}</h3>
                            <p>{description}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section id="about-process" className="about-section about-process">
                <div className="about-heading about-heading--center">
                    <span className="about-eyebrow">Đơn giản &amp; minh bạch</span>
                    <h2>
                        Quy trình mua &amp; sử dụng
                    </h2>
                </div>

                <ol className="about-steps-grid">
                    {STEPS.map((step) => (
                        <li key={step.num} className="about-step-card">
                            <span className="about-step-card__num">{step.num}</span>
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="about-cta">
                <div className="about-cta__content">
                    <span className="about-eyebrow about-eyebrow--light">Bắt đầu ngay</span>
                    <h2>
                        Sẵn sàng tìm mã nguồn cho <span className="about-accent">dự án tiếp theo </span>
                    </h2>
                    <p>
                        Duyệt qua hàng trăm mẫu website, ứng dụng và hệ thống quản trị đã sẵn sàng triển khai.
                    </p>
                </div>
                <div className="about-cta__actions">
                    <Link to="/products" className="about-btn about-btn--coral">
                        Xem tất cả sản phẩm
                        <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                </div>
            </section>
        </main>
    )
}