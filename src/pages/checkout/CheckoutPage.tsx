import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Ticket, X } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../app/hook'
import { removeFromCart } from '../../app/slices/cartSlice'
import { upsertOrder } from '../../app/slices/orderSlice'
import { getErrorMessage } from '../../libs/apiClient'
import { orderService, voucherService } from '../../libs/services'
import type { Order, PaymentMethod, VoucherValidationResult } from '../../libs/types'
import { WARRANTY_DAYS } from '../../libs/warranty'
import '../../styles/checkout-item.css'

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

const QUICK_VOUCHERS = ['WELCOME10', 'GIAM100K']

export function CheckoutPage() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const cartItems = useAppSelector((state) => state.cart.items)
    const selectedIds = useAppSelector((state) => state.cart.selectedIdx)
    const libraryItems = useAppSelector((state) => state.library.items)
    const libraryIds = libraryItems.map((item) => item.id)

    const checkoutItems = cartItems.filter(
        (item) => selectedIds.includes(item.id) && !libraryIds.includes(item.id),
    )
    const totalAmount = checkoutItems.reduce(
        (sum, item) => sum + (item.salePrice ?? item.price),
        0,
    )

    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card')
    const [status, setStatus] = useState<'idle' | 'processing' | 'failed'>('idle')
    const [pendingOrder, setPendingOrder] = useState<Order | null>(null)
    const [error, setError] = useState('')

    // --- State phục vụ chức năng Voucher ---
    const [voucherInput, setVoucherInput] = useState('')
    const [appliedVoucher, setAppliedVoucher] = useState<VoucherValidationResult | null>(null)
    const [voucherStatus, setVoucherStatus] = useState<'idle' | 'checking'>('idle')
    const [voucherError, setVoucherError] = useState('')

    // --- Derived State: Tính trực tiếp từ totalAmount và appliedVoucher ---
    const discountAmount = appliedVoucher ? appliedVoucher.discountAmount : 0
    const finalAmount = Math.max(0, totalAmount - discountAmount)

    const handleApplyVoucher = async (event?: FormEvent, presetCode?: string) => {
        event?.preventDefault()
        const codeToCheck = (presetCode ?? voucherInput).trim().toUpperCase()
        if (!codeToCheck || voucherStatus === 'checking' || !checkoutItems.length) return

        setVoucherInput(codeToCheck)
        setVoucherStatus('checking')
        setVoucherError('')

        try {
            const result = await voucherService.validate(
                codeToCheck,
                checkoutItems.map((item) => item.id),
            )
            setAppliedVoucher(result)
            // Xóa đơn tạm cũ (nếu có) để lần thanh toán tới tạo đơn mới với giá đã giảm
            setPendingOrder(null)
        } catch (cause) {
            setAppliedVoucher(null)
            setVoucherError(getErrorMessage(cause))
        } finally {
            setVoucherStatus('idle')
        }
    }

    const handleRemoveVoucher = () => {
        setAppliedVoucher(null)
        setVoucherInput('')
        setVoucherError('')
        setPendingOrder(null)
    }

    const confirm = async () => {
        if (!checkoutItems.length || status === 'processing') return
        setStatus('processing')
        setError('')
        try {
            let order = pendingOrder
            if (!order) {
                order = await orderService.create(
                    checkoutItems.map((item) => item.id),
                    appliedVoucher?.voucher.code,
                )
                setPendingOrder(order)
                dispatch(upsertOrder(order))
            }
            await orderService.pay(order.id, paymentMethod)
            let result = order
            for (
                let attempt = 0;
                attempt < 10 && result.status !== 'paid' && result.status !== 'failed';
                attempt += 1
            ) {
                await wait(600)
                result = await orderService.get(order.id)
            }
            dispatch(upsertOrder(result))
            if (result.status === 'paid') {
                result.items.forEach((item) => dispatch(removeFromCart(item.productId)))
                navigate(`/orders/${result.id}`, { replace: true, state: { justPaid: true } })
                return
            }
            setStatus('failed')
            setError(
                result.status === 'failed'
                    ? 'Giao dịch chưa thành công. Đơn hàng vẫn được lưu, bạn có thể đổi phương thức và thử lại.'
                    : 'Hệ thống vẫn đang xử lý giao dịch. Vui lòng kiểm tra lại trong mục Đơn hàng.',
            )
        } catch (cause) {
            setStatus('failed')
            setError(getErrorMessage(cause))
        }
    }

    return (
        <main className="checkout-page">
            <div className="checkout-heading">
                <span className="home-section__eyebrow">HOÀN TẤT ĐƠN HÀNG</span>
                <h1 className="checkout-title">Xác nhận thanh toán</h1>
                <p>Kiểm tra sản phẩm đã chọn và chọn phương thức thanh toán.</p>
            </div>

            {checkoutItems.length === 0 ? (
                <div className="catalog-empty">
                    <h3>Chưa có sản phẩm nào được chọn</h3>
                    <p>Hãy quay lại giỏ hàng và chọn ít nhất một mã nguồn để thanh toán.</p>
                    <Link to="/cart">Quay lại giỏ hàng</Link>
                </div>
            ) : (
                <div className="cart-layout">
                    <div className="cart-left-column">
                        <section className="checkout-section">
                            <h2 className="section-title">
                                Sản phẩm ({checkoutItems.length})
                            </h2>
                            {checkoutItems.map((item) => {
                                const hasDiscount = item.salePrice !== undefined && item.salePrice < item.price
                                const discountPercent = hasDiscount ? Math.round(((item.price - item.salePrice!) / item.price) * 100) : 0
                                return (
                                    <div className="cart-item cart-item--checkout" key={item.id}>
                                        <div className="cart-item__thumb-link">
                                            {item.thumbnail ? (
                                                <img src={item.thumbnail} alt={item.title} className="item-img" loading="lazy" />
                                            ) : (
                                                <div className="checkout-thumb-empty" aria-hidden="true">Chưa có ảnh</div>
                                            )}
                                            {hasDiscount && <span className="cart-item__discount-badge">-{discountPercent}%</span>}
                                        </div>

                                        <div className="item-info">
                                            <div className="item-header-row">
                                                <h3 className="item-name">{item.title}</h3>
                                            </div>
                                            <div className="item-provider">
                                                Cung cấp bởi <span>SourceCodeTST</span>
                                            </div>
                                            <div className="item-price-group">
                                                {hasDiscount ? (
                                                    <>
                                                        <span className="item-price-sale">{item.salePrice!.toLocaleString('vi-VN')} đ</span>
                                                        <span className="item-price-original">{item.price.toLocaleString('vi-VN')} đ</span>
                                                    </>
                                                ) : (
                                                    <span className="item-price">{item.price.toLocaleString('vi-VN')} đ</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </section>

                        <section className="checkout-section">
                            <h2 className="section-title">Phương thức thanh toán</h2>
                            <div className="payment-methods">
                                <label className={`payment-method-label ${paymentMethod === 'card' ? 'active' : ''}`}>
                                    <input type="radio" name="payment" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} />
                                    <div className="payment-info">
                                        <h4>Thẻ thanh toán</h4>
                                        <p>Giao dịch mô phỏng được xử lý tự động.</p>
                                    </div>
                                </label>
                                <label className={`payment-method-label ${paymentMethod === 'wallet' ? 'active' : ''}`}>
                                    <input type="radio" name="payment" checked={paymentMethod === 'wallet'} onChange={() => setPaymentMethod('wallet')} />
                                    <div className="payment-info">
                                        <h4>Ví điện tử</h4>
                                        <p>Chọn để mô phỏng giao dịch không thành công.</p>
                                    </div>
                                </label>
                            </div>
                        </section>

                        <section className="checkout-section checkout-policy">
                            <h2 className="section-title">Quyền lợi sau khi mua</h2>
                            <ul className="benefit-list">
                                <li>Tải mã nguồn ngay sau khi thanh toán thành công, tải lại không giới hạn</li>
                                <li>Bảo hành {WARRANTY_DAYS} ngày kể từ ngày thanh toán</li>
                                <li>Hướng dẫn cài đặt chi tiết và hỗ trợ kỹ thuật</li>
                            </ul>
                            <p className={"benefit-low-btn"}>
                                <Link to="/chinh-sach#bao-hanh">Xem chính sách bảo hành</Link> {' '}
                                <Link to="/chinh-sach#hoan-tien">Chính sách hoàn tiền</Link>
                            </p>
                        </section>
                    </div>

                    <aside className="cart-summary">
                        <div className="voucher-box">
                            <label className="voucher-box__label" htmlFor="checkout-voucher-input">
                                <Ticket size={15} strokeWidth={2.2} />
                                <span>Mã giảm giá</span>
                            </label>

                            {appliedVoucher ? (
                                <div className="voucher-applied">
                                    <div className="voucher-applied__info">
                                        <strong>{appliedVoucher.voucher.code}</strong>
                                        <span>{appliedVoucher.voucher.title}</span>
                                    </div>
                                    <button type="button" className="voucher-applied__remove" aria-label="Gỡ mã giảm giá" disabled={status === 'processing'} onClick={handleRemoveVoucher}>
                                        <X size={15} />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <form className="voucher-form" onSubmit={handleApplyVoucher}>
                                        <input id="checkout-voucher-input" type="text" className="voucher-form__input" placeholder="Nhập mã (VD: WELCOME10)" value={voucherInput} disabled={voucherStatus === 'checking' || status === 'processing'} onChange={(e) => {setVoucherInput(e.target.value.toUpperCase())
                                            if (voucherError) setVoucherError('')}}/>
                                        <button type="submit" className="voucher-form__btn" disabled={!voucherInput.trim() || voucherStatus === 'checking' || status === 'processing'}>
                                            {voucherStatus === 'checking' ? 'Đang kiểm tra...' : 'Áp dụng'}
                                        </button>
                                    </form>

                                    <div className="voucher-hints">
                                        <span>Mã gợi ý:</span>
                                        {QUICK_VOUCHERS.map((code) => (
                                            <button key={code} type="button" className="voucher-hint-chip" disabled={voucherStatus === 'checking' || status === 'processing'} onClick={() => handleApplyVoucher(undefined, code)}>
                                                {code}
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}

                            {voucherError && (
                                <p className="voucher-error" role="alert">
                                    {voucherError}
                                </p>
                            )}
                        </div>

                        <div className="summary-row">
                            <span>Tạm tính</span>
                            <span>{totalAmount.toLocaleString('vi-VN')} đ</span>
                        </div>
                        {appliedVoucher && (
                            <div className="summary-row summary-row--discount">
                                <span>Giảm giá ({appliedVoucher.voucher.code})</span>
                                <span>-{discountAmount.toLocaleString('vi-VN')} đ</span>
                            </div>
                        )}
                        <div className="summary-row">
                            <span>Phí thanh toán</span>
                            <span>Miễn phí</span>
                        </div>
                        <div className="summary-total">
                            <span>Tổng tiền</span>
                            <strong>{finalAmount.toLocaleString('vi-VN')} đ</strong>
                        </div>
                        {error && (
                            <p className="checkout-error" role="alert">
                                {error}
                            </p>
                        )}
                        <button className="btn-checkout" disabled={status === 'processing'} onClick={confirm}>
                            {status === 'processing'
                                ? 'Đang xử lý thanh toán...'
                                : status === 'failed'
                                    ? 'Thử thanh toán lại'
                                    : 'Xác nhận thanh toán'}
                        </button>
                        <button className="btn-back-cart" onClick={() => navigate('/cart')}>
                            ← Quay lại giỏ hàng
                        </button>
                        <p className="checkout-secure">
                            Đơn hàng được lưu trong tài khoản để bạn theo dõi.
                        </p>
                    </aside>
                </div>
            )}
        </main>
    )
}

export default CheckoutPage