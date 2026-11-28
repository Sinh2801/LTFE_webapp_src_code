import UserAvatar from '../common/UserAvatar'
import { formatDate } from '../../libs/format'
import type { User } from '../../libs/types'

interface Stat {
    label: string
    value: number
}

function ProfileHero({ user, stats }: { user: User; stats: Stat[] }) {
    return (
        <section className="acct-hero">
            <div className="acct-hero__who">
                <UserAvatar user={user} size={68} className="acct-hero__avatar" />
                <div>
                    <span className="home-section__eyebrow acct-hero__eyebrow">TÀI KHOẢN CỦA TÔI</span>
                    <h1>{user.fullName}</h1>
                    <p>{user.email} · Thành viên từ {formatDate(user.createdAt)}</p>
                </div>
            </div>
            <ul className="acct-hero__stats">
                {stats.map((stat) => (
                    <li key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></li>
                ))}
            </ul>
        </section>
    )
}

export default ProfileHero
