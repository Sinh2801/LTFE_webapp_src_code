import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAppSelector } from '../app/hook'
import PageBanner, { type BannerVariant } from '../components/common/PageBanner'
import { useToast } from '../components/common/Toast'
import '../styles/contact.css'
import { normalizeFullName, validateEmail, validateFullName } from '../libs/validation'

const CONTACT_BANNER: BannerVariant = 'photo'

const TOPICS = [
    'Hỗ trợ kỹ thuật',
    'Bảo hành mã nguồn',
    'Thanh toán & hoàn tiền',
    'Tùy chỉnh mã nguồn',
    'Hợp tác kinh doanh',
    'Khác',
]

const CONTACT_CHANNELS = [
    { key: 'email', title: 'Email', value: 'support@sourcecodetst.vn', hint: 'Phản hồi trong 24 giờ làm việc' },
    { key: 'phone', title: 'Hotline', value: '0901 234 567', hint: 'Gọi trong giờ hỗ trợ' },
    { key: 'address', title: 'Địa chỉ', value: 'TP. Hồ Chí Minh, Việt Nam', hint: 'Làm việc online là chính' },
    { key: 'hours', title: 'Giờ hỗ trợ', value: '08:00 - 21:00', hint: 'Thứ 2 đến Chủ nhật' },
]

const QUICK_LINKS = [
    { to: '/chinh-sach#bao-hanh', title: 'Bảo hành & hỗ trợ', desc: 'Thời hạn, phạm vi và cách gửi yêu cầu' },
    { to: '/chinh-sach#huong-dan-cai-dat', title: 'Hướng dẫn cài đặt', desc: 'Quy trình chạy mã nguồn từng bước' },
    { to: '/chinh-sach#hoan-tien', title: 'Chính sách hoàn tiền', desc: 'Điều kiện và thời gian hoàn tiền' },
]

interface ContactValues {
    fullName: string
    email: string
    topic: string
    message: string
}

type ContactErrors = Partial<Record<keyof ContactValues, string>>

const MESSAGE_MIN = 10
const MESSAGE_MAX = 1000

function validateContact(values: ContactValues): ContactErrors {
    const errors: ContactErrors = {}
    const nameError = validateFullName(values.fullName)
    if (nameError) errors.fullName = nameError
    const emailError = validateEmail(values.email)
    if (emailError) errors.email = emailError
    if (!values.topic) errors.topic = 'Vui lòng chọn chủ đề'
    const message = values.message.trim()
    if (message.length < MESSAGE_MIN) errors.message = `Nội dung tối thiểu ${MESSAGE_MIN} ký tự`
    else if (message.length > MESSAGE_MAX) errors.message = `Nội dung tối đa ${MESSAGE_MAX} ký tự`
    return errors
}

function ChannelIcon({ type }: { type: string }) {
    const paths: Record<string, string> = {
        email: 'M3 6h18v12H3zM3 7l9 6 9-6',
        phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
        address: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
        hours: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    }
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={paths[type]} />
        </svg>
    )
}

function ContactPage() {
    const user = useAppSelector((state) => state.auth.user)
    const { showToast } = useToast()
    const location = useLocation()
    const prefill = (location.state ?? {}) as { topic?: string; message?: string }
    const [values, setValues] = useState<ContactValues>({
        fullName: user?.fullName ?? '',
        email: user?.email ?? '',
        topic: prefill.topic && TOPICS.includes(prefill.topic) ? prefill.topic : '',
        message: prefill.message ?? '',
    })
    const [errors, setErrors] = useState<ContactErrors>({})
    const [sending, setSending] = useState(false)
    const [sent, setSent] = useState(false)

    useEffect(() => { document.title = 'Liên hệ | SourceCodeTST' }, [])

    function update(field: keyof ContactValues, value: string) {
        setValues((current) => ({ ...current, [field]: value }))
        if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const nextErrors = validateContact(values)
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) return

        setSending(true)
        await new Promise((resolve) => window.setTimeout(resolve, 700))
        setSending(false)
        setSent(true)
        showToast('Đã gửi yêu cầu, chúng tôi sẽ phản hồi qua email', 'success')
    }

    function resetForm() {
        setSent(false)
        setValues((current) => ({ ...current, topic: '', message: '' }))
    }

    return (
        <>
            <PageBanner
                variant={CONTACT_BANNER}
                eyebrow="SourceCodeTST"
                title="LIÊN HỆ"
            />

            <main className="contact-page">
                <div className="contact-layout">
                    <aside className="contact-channels" aria-label="Thông tin liên hệ">
                        {CONTACT_CHANNELS.map((item) => (
                            <article className="contact-channel" key={item.key}>
                                <span className="contact-channel__icon"><ChannelIcon type={item.key} /></span>
                                <div>
                                    <h2>{item.title}</h2>
                                    <strong>{item.value}</strong>
                                    <p>{item.hint}</p>
                                </div>
                            </article>
                        ))}
                    </aside>

                    <section className="contact-card" aria-labelledby="contact-form-title">
                        {sent ? (
                            <div className="contact-success" role="status">
                                <span className="contact-success__icon" aria-hidden="true">✓</span>
                                <h2 id="contact-form-title">Đã nhận yêu cầu của bạn</h2>
                                <p>Chúng tôi sẽ phản hồi qua email <strong>{values.email}</strong> trong tối đa 24 giờ làm việc.</p>
                                <button type="button" className="btn-ghost" onClick={resetForm}>Gửi yêu cầu khác</button>
                            </div>
                        ) : (
                            <form className="contact-form" onSubmit={handleSubmit} noValidate>
                                <h2 id="contact-form-title">Gửi tin nhắn</h2>
                                <p className="contact-form__lead">Điền thông tin bên dưới, các trường có dấu * là bắt buộc.</p>

                                <div className="contact-form__row">
                                    <label className="contact-field">
                                        <span>Họ và tên *</span>
                                        <input
                                            value={values.fullName}
                                            maxLength={60}
                                            aria-invalid={Boolean(errors.fullName)}
                                            onChange={(event) => update('fullName', event.target.value)}
                                            onBlur={() => update('fullName', normalizeFullName(values.fullName))}
                                        />
                                        {errors.fullName && <small role="alert">{errors.fullName}</small>}
                                    </label>
                                    <label className="contact-field">
                                        <span>Email *</span>
                                        <input
                                            type="email"
                                            value={values.email}
                                            maxLength={100}
                                            aria-invalid={Boolean(errors.email)}
                                            onChange={(event) => update('email', event.target.value)}
                                        />
                                        {errors.email && <small role="alert">{errors.email}</small>}
                                    </label>
                                </div>

                                <label className="contact-field">
                                    <span>Chủ đề *</span>
                                    <select
                                        value={values.topic}
                                        aria-invalid={Boolean(errors.topic)}
                                        onChange={(event) => update('topic', event.target.value)}
                                    >
                                        <option value="">-- Chọn chủ đề --</option>
                                        {TOPICS.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
                                    </select>
                                    {errors.topic && <small role="alert">{errors.topic}</small>}
                                </label>

                                <label className="contact-field">
                                    <span>Nội dung *</span>
                                    <textarea
                                        rows={6}
                                        value={values.message}
                                        maxLength={MESSAGE_MAX + 50}
                                        aria-invalid={Boolean(errors.message)}
                                        placeholder="Mô tả ngắn gọn vấn đề hoặc câu hỏi của bạn. Nếu liên quan đến đơn hàng, hãy ghi kèm mã đơn."
                                        onChange={(event) => update('message', event.target.value)}
                                    />
                                    <div className="contact-field__meta">
                                        {errors.message ? <small role="alert">{errors.message}</small> : <span />}
                                        <span>{values.message.trim().length}/{MESSAGE_MAX}</span>
                                    </div>
                                </label>

                                <button type="submit" className="btn-solid contact-form__submit" disabled={sending}>
                                    {sending ? 'Đang gửi...' : 'Gửi tin nhắn'}
                                </button>
                            </form>
                        )}
                    </section>
                </div>

                <section className="contact-quick" aria-labelledby="contact-quick-title">
                    <h2 id="contact-quick-title">Có thể bạn cần tìm nhanh</h2>
                    <div className="contact-quick__grid">
                        {QUICK_LINKS.map((item) => (
                            <Link key={item.to} to={item.to} className="contact-quick__item">
                                <strong>{item.title}</strong>
                                <span>{item.desc}</span>
                            </Link>
                        ))}
                    </div>
                </section>

                <div className="policy-cta contact-cta">
                    <div><strong>Đã mua mã nguồn và cần hỗ trợ?</strong><span>Gửi yêu cầu bảo hành trong Hồ sơ để được ưu tiên xử lý.</span></div>
                    <Link className="btn-solid" to="/profile?tab=bao-hanh">Gửi yêu cầu bảo hành</Link>
                </div>
            </main>
        </>
    )
}

export default ContactPage