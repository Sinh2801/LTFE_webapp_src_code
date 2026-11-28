import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import sourceCodeLogo from '../../assets/sourcecode-logo.png'
import { useTranslation } from '../../libs/i18n'

function Footer() {
    const [email, setEmail] = useState('')
    const [subscribed, setSubscribed] = useState(false)
    const { t } = useTranslation()

    function handleSubscribe(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!email.trim()) return
        setSubscribed(true)
        setEmail('')
    }

    return (
        <footer className="site-footer">
            <div className="footer-container">
                <div className="footer-column footer-brand">
                    <Link to="/" className="footer-brand-link">
                        <img className="footer-brand-logo" src={sourceCodeLogo} alt="" />
                        <span>SourceCode<span className="brand-accent">TST</span></span>
                    </Link>
                    <p>{t('footer_slogan')}</p>
                    <div className="footer-contact-info">
                        <p><span>{t('footer_email')}</span> support@sourcecodetst.vn</p>
                        <p><span>{t('footer_hotline')}</span> 0901 234 567</p>
                        <p><span>{t('footer_address')}</span> {t('footer_address_val')}</p>
                        <p><span>{t('footer_support')}</span> {t('footer_support_time')}</p>
                    </div>
                </div>

                <div className="footer-column">
                    <h3>{t('footer_col_categories')}</h3>
                    <Link to="/products">{t('footer_cat_all')}</Link>
                    <Link to="/products?category=website">{t('footer_cat_web')}</Link>
                    <Link to="/products?category=mobile-app">{t('footer_cat_mobile')}</Link>
                    <Link to="/products?category=desktop-app">{t('footer_cat_desktop')}</Link>
                    <Link to="/products?category=game">{t('footer_cat_game')}</Link>
                    <Link to="/products?category=ai-ml">{t('footer_cat_ai')}</Link>
                    <Link to="/products?category=management">{t('footer_cat_crm')}</Link>
                </div>

                <div className="footer-column">
                    <h3>{t('footer_col_services')}</h3>
                    <Link to="/products?sort=newest">{t('footer_srv_newest')}</Link>
                    <Link to="/products?sort=rating">{t('footer_srv_rating')}</Link>
                    <Link to="/favorites">{t('footer_srv_fav')}</Link>
                    <Link to="/cart">{t('footer_srv_cart')}</Link>
                    <Link to="/profile">{t('footer_srv_history')}</Link>
                </div>

                <div className="footer-column">
                    <h3>{t('footer_col_support')}</h3>
                    <a href="/#how-it-works">{t('footer_sup_steps')}</a>
                    <a href="/#danh-gia">{t('footer_sup_reviews')}</a>
                    <a href="/#tin-tuc">{t('footer_sup_news')}</a>
                    <Link to="/chinh-sach#mua-va-tai">{t('footer_sup_policy_download')}</Link>
                    <Link to="/chinh-sach#bao-hanh">{t('footer_sup_policy_warranty')}</Link>
                    <Link to="/chinh-sach#huong-dan-cai-dat">{t('footer_sup_policy_guide')}</Link>
                </div>

                <div className="footer-column">
                    <h3>{t('footer_col_newsletter')}</h3>
                    <p>{t('footer_newsletter_desc')}</p>
                    <form className="newsletter" onSubmit={handleSubscribe}>
                        <input
                            type="email"
                            placeholder={t('footer_newsletter_placeholder')}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <button type="submit">{t('footer_newsletter_btn')}</button>
                    </form>
                    {subscribed && <span className="newsletter-success">{t('footer_newsletter_success')}</span>}
                    <div className="footer-payments">
                        <span>{t('footer_payment_title')}</span>
                        <div className="footer-payment-tags">
                            <span className="payment-tag">{t('footer_pay_qr')}</span>
                            <span className="payment-tag">VNPay</span>
                            <span className="payment-tag">MoMo</span>
                            <span className="payment-tag">{t('footer_pay_card')}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <div className="footer-bottom-content">
                    <span>{t('footer_copyright')}</span>
                    <div className="footer-bottom-links">
                        <span>{t('footer_privacy')}</span>
                        <span>•</span>
                        <span>{t('footer_terms')}</span>
                        <span>•</span>
                        <Link to="/chinh-sach#hoan-tien">{t('footer_refund')}</Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer
