import policyBanner from '../../assets/policy-banner-bg.png'
import contactBanner from '../../assets/hero-banner-contact.png'

export type BannerVariant = 'photo' | 'contact' | 'mesh' | 'minimal'

const BACKGROUNDS: Partial<Record<BannerVariant, string>> = {
    photo: policyBanner,
    contact: contactBanner,
}

interface PageBannerProps {
    variant: BannerVariant
    eyebrow: string
    title: string
    description?: string
}

function PageBanner({ variant, eyebrow, title, description }: PageBannerProps) {
    const background = BACKGROUNDS[variant]

    return (
        <section
            className={`page-banner page-banner--${variant}`}
            style={background ? { backgroundImage: `url(${background})` } : undefined}
        >
            <div className="page-banner__content">
                <span className="page-banner__eyebrow">{eyebrow}</span>
                <h1 className="page-banner__title">{title}</h1>
                {description && <p className="page-banner__desc">{description}</p>}
            </div>
            <div className="ux-shape-divider ux-shape-divider--bottom" aria-hidden="true">
                <svg viewBox="0 0 1000 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                    <path
                        className="ux-shape-fill"
                        d="M1000 100H0V80H479.686C481.808 80 483.843 80.8429 485.343 82.3432L497.879 94.8787C499.05 96.0503 500.95 96.0503 502.121 94.8787L514.657 82.3431C516.157 80.8428 518.192 80 520.314 80H1000V100Z"
                    />
                </svg>
            </div>
        </section>
    )
}

export default PageBanner
