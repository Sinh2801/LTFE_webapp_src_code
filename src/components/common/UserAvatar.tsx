import type { CSSProperties } from 'react'
import type { User } from '../../libs/types'
import { getAvatarPreset, isImageAvatar } from '../../libs/avatar'
import '../../styles/avatar.css'

interface UserAvatarProps {
    user: Pick<User, 'fullName' | 'avatar'>
    size?: number
    className?: string
}

function UserAvatar({ user, size = 40, className = '' }: UserAvatarProps) {
    const style: CSSProperties = { width: size, height: size, fontSize: Math.round(size * 0.42) }
    const classes = `user-avatar ${className}`.trim()
    const initial = user.fullName.trim().charAt(0).toUpperCase() || '?'
    const avatar = user.avatar ?? null

    if (avatar && isImageAvatar(avatar)) {
        return (
            <span className={classes} style={style} aria-hidden="true">
                <img src={avatar} alt="" draggable={false} />
            </span>
        )
    }

    const preset = avatar ? getAvatarPreset(avatar) : undefined
    if (preset) {
        const presetStyle: CSSProperties = { ...style, background: `linear-gradient(135deg, ${preset.from}, ${preset.to})` }
        return (
            <span className={classes} style={presetStyle} aria-hidden="true">
                {preset.glyph ? (
                    <svg viewBox="0 0 24 24"><path d={preset.glyph} /></svg>
                ) : (
                    initial
                )}
            </span>
        )
    }

    return (
        <span className={classes} style={style} aria-hidden="true">{initial}</span>
    )
}

export default UserAvatar
