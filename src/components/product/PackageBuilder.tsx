import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hook'
import { addToCart } from '../../app/slices/cartSlice'
import { resetBuild, selectBuild, setLicense, setSelected, setStep, setSupport } from '../../app/slices/builderSlice'
import useAPI from '../../hooks/useAPI'
import { API_URL } from '../../libs/productApi'
import {
    buildBreakdown,
    buildSummary,
    calcTotal,
    completionPercent,
    missingRequirements,
    toggleModule,
    withDependencies,
    type BuildModule,
    type LicenseTier,
    type SupportPlan,
} from '../../libs/packageBuilder'
import type { Product } from '../../libs/types'
import { useToast } from '../common/Toast'
import '../../styles/package-builder.css'

const STEPS = ['Tính năng', 'Giấy phép & hỗ trợ', 'Xác nhận'] as const
const formatVnd = (value: number) => `${value.toLocaleString('vi-VN')}đ`

async function copyText(text: string): Promise<boolean> {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text)
            return true
        }
    } catch {
    }
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
}

interface PackageBuilderProps {
    product: Product
}

function PackageBuilder({ product }: PackageBuilderProps) {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { showToast } = useToast()
    const build = useAppSelector((state) => selectBuild(state, product.id))
    const modulesState = useAPI<BuildModule[]>(`${API_URL}/buildModules`)
    const plansState = useAPI<SupportPlan[]>(`${API_URL}/supportPlans`)
    const licensesState = useAPI<LicenseTier[]>(`${API_URL}/licenseTiers`)

    const modules = modulesState.data ?? []
    const plans = plansState.data ?? []
    const licenses = licensesState.data ?? []
    const { selected, supportId, licenseId, step } = build
    const support = plans.find((plan) => plan.id === supportId)
    const license = licenses.find((item) => item.id === licenseId) ?? licenses[0]
    const total = calcTotal(product, selected, modules, support, license)
    const percent = completionPercent(selected, modules)
    const breakdown = buildBreakdown(product, selected, modules, support, license)
    const summary = buildSummary(product, selected, modules, support, license)

    if (modulesState.loading || plansState.loading || licensesState.loading) {
        return <section className="package-builder"><div className="loading"><span className="loading__spinner" />Đang tải cấu hình...</div></section>
    }
    const loadError = modulesState.error ?? plansState.error ?? licensesState.error
    if (loadError) {
        return (
            <section className="package-builder">
                <p>Không tải được dữ liệu cấu hình. {loadError}</p>
                <button type="button" className="btn-ghost" onClick={() => { modulesState.refetch(); plansState.refetch(); licensesState.refetch() }}>Thử lại</button>
            </section>
        )
    }

    const goTo = (next: number) => dispatch(setStep({ productId: product.id, step: next }))

    function handleToggle(id: string) {
        dispatch(setSelected({ productId: product.id, selected: toggleModule(selected, id, modules) }))
    }

    function applyPreset(ids: string[]) {
        dispatch(setSelected({ productId: product.id, selected: withDependencies(ids, modules) }))
        showToast('Đã áp dụng gói mẫu. Bạn có thể chỉnh thêm tính năng.', 'success')
    }

    async function handleCopy() {
        const ok = await copyText(summary)
        showToast(ok ? 'Đã sao chép cấu hình gói' : 'Không sao chép được, hãy chọn văn bản bên dưới và sao chép thủ công', ok ? 'success' : 'error')
    }

    function handleQuote() {
        navigate('/lien-he', { state: { topic: 'Tùy chỉnh mã nguồn', message: summary } })
    }

    function handleAddBase() {
        dispatch(addToCart(product))
        showToast('Đã thêm sản phẩm vào giỏ hàng (giá gốc)', 'success')
        navigate('/cart')
    }

    const presets = [
        { id: 'basic', name: 'Cơ bản', desc: 'Chỉ mã nguồn gốc', ids: [] as string[] },
        { id: 'standard', name: 'Tiêu chuẩn', desc: 'Đăng nhập Google, đa ngôn ngữ, chế độ tối', ids: ['mod-google-login', 'mod-multilang', 'mod-dark-mode'] },
        { id: 'full', name: 'Đầy đủ', desc: 'Tất cả tính năng', ids: modules.map((m) => m.id) },
    ]

    return (
        <section className="package-builder" aria-labelledby="package-builder-title">
            <div className="package-builder__head">
                <h2 id="package-builder-title">Tự dựng gói của bạn</h2>
                <p>Chọn tính năng, giấy phép và hỗ trợ. Tổng tiền cập nhật ngay theo lựa chọn của bạn.</p>
            </div>

            <ol className="pb-stepper" aria-label="Các bước">
                {STEPS.map((label, index) => {
                    const number = index + 1
                    const state = number < step ? 'done' : number === step ? 'current' : 'todo'
                    return (
                        <li key={label} className={`pb-stepper__item is-${state}`} aria-current={number === step ? 'step' : undefined}>
                            <button type="button" className="pb-stepper__btn" disabled={number > step} onClick={() => goTo(number)}>
                                <span className="pb-stepper__num">{number < step ? '✓' : number}</span>
                                <span className="pb-stepper__label">{label}</span>
                            </button>
                        </li>
                    )
                })}
            </ol>

            {step === 1 && (
                <div className="pb-step">
                    <div className="pb-presets" role="group" aria-label="Gói mẫu">
                        {presets.map((preset) => (
                            <button key={preset.id} type="button" className="pb-preset" onClick={() => applyPreset(preset.ids)}>
                                <strong>{preset.name}</strong>
                                <span>{preset.desc}</span>
                            </button>
                        ))}
                    </div>

                    <div className="pb-progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Mức hoàn thiện gói">
                        <div className="pb-progress__bar" style={{ width: `${percent}%` }} />
                    </div>
                    <p className="pb-summary__text">{selected.length}/{modules.length} tính năng đã chọn</p>

                    <div className="package-builder__modules">
                        {modules.map((module) => {
                            const on = selected.includes(module.id)
                            const missing = missingRequirements(module, selected, modules)
                            const locked = !on && missing.length > 0
                            const missingNames = missing.map((item) => item.name).join(', ')
                            return (
                                <button
                                    key={module.id}
                                    type="button"
                                    className={`pb-module ${on ? 'is-on' : ''} ${locked ? 'is-locked' : ''}`}
                                    aria-pressed={on}
                                    disabled={locked}
                                    title={locked ? `Cần bật trước: ${missingNames}` : undefined}
                                    onClick={() => handleToggle(module.id)}
                                >
                                    <span className="pb-module__top">
                                        <span className="pb-module__name">{module.name}</span>
                                        <span className="pb-module__price">+{formatVnd(module.price)}</span>
                                    </span>
                                    <span className="pb-module__desc">{module.description}</span>
                                    <span className="pb-module__tech">{module.technologies.join(' · ')}</span>
                                    {locked && <span className="pb-module__lock">Cần bật trước: {missingNames}</span>}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="pb-step">
                    <fieldset className="pb-support">
                        <legend>Giấy phép sử dụng</legend>
                        {licenses.map((item) => (
                            <label key={item.id}>
                                <input type="radio" name={`license-${product.id}`} checked={license?.id === item.id} onChange={() => dispatch(setLicense({ productId: product.id, licenseId: item.id }))} />
                                <strong>{item.name}</strong>
                                <span>{item.price > 0 ? `+${formatVnd(item.price)}` : 'Miễn phí'}</span>
                                <small>{item.description}</small>
                            </label>
                        ))}
                    </fieldset>

                    <fieldset className="pb-support pb-support--next">
                        <legend>Gói hỗ trợ</legend>
                        <label>
                            <input type="radio" name={`support-${product.id}`} checked={supportId === null} onChange={() => dispatch(setSupport({ productId: product.id, supportId: null }))} />
                            <span>Không cần hỗ trợ</span>
                            <span />
                        </label>
                        {plans.map((plan) => (
                            <label key={plan.id}>
                                <input type="radio" name={`support-${product.id}`} checked={supportId === plan.id} onChange={() => dispatch(setSupport({ productId: product.id, supportId: plan.id }))} />
                                <strong>{plan.name}</strong>
                                <span>+{formatVnd(plan.price)}</span>
                                <small>{plan.description}</small>
                            </label>
                        ))}
                    </fieldset>
                </div>
            )}

            {step === 3 && (
                <div className="pb-step">
                    <table className="pb-breakdown">
                        <tbody>
                            {breakdown.map((line) => (
                                <tr key={line.label}>
                                    <td>{line.label}</td>
                                    <td className="pb-breakdown__amount">{formatVnd(line.amount)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th>Tổng tạm tính</th>
                                <th className="pb-breakdown__amount pb-total"><strong>{formatVnd(total)}</strong></th>
                            </tr>
                        </tfoot>
                    </table>

                    <textarea
                        className="pb-preview"
                        readOnly
                        value={summary}
                        aria-label="Văn bản cấu hình gói"
                        onFocus={(event) => event.currentTarget.select()}
                        rows={Math.max(6, summary.split('\n').length)}
                    />

                    <div className="pb-choice">
                        <div className="pb-choice__card">
                            <strong>Gửi yêu cầu báo giá</strong>
                            <span>Gói tùy chỉnh có giá riêng. Chúng tôi sẽ xác nhận giá và phản hồi qua email.</span>
                            <button type="button" className="btn-solid" onClick={handleQuote}>Gửi yêu cầu báo giá</button>
                        </div>
                        <div className="pb-choice__card">
                            <strong>Mua sản phẩm gốc ngay</strong>
                            <span>Thêm sản phẩm vào giỏ với giá gốc. Gói tùy chỉnh không áp dụng cho đơn mua trực tiếp.</span>
                            <button type="button" className="btn-ghost" onClick={handleAddBase}>Thêm vào giỏ (giá gốc)</button>
                        </div>
                    </div>
                    <div className="pb-actions">
                        <button type="button" className="btn-ghost" onClick={handleCopy}>Sao chép cấu hình</button>
                    </div>
                </div>
            )}

            <div className="pb-nav">
                <div className="pb-nav__total">Tạm tính<strong>{formatVnd(total)}</strong></div>
                <div className="pb-nav__buttons">
                    <button type="button" className="btn-ghost" onClick={() => dispatch(resetBuild(product.id))} disabled={selected.length === 0 && !support && licenseId === null}>Làm lại</button>
                    {step > 1 && <button type="button" className="btn-ghost" onClick={() => goTo(step - 1)}>Quay lại</button>}
                    {step < 3 && <button type="button" className="btn-solid" onClick={() => goTo(step + 1)}>Tiếp theo</button>}
                </div>
            </div>
        </section>
    )
}

export default PackageBuilder
