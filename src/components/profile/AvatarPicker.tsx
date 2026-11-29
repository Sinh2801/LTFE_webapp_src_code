import { useRef, useState, type ChangeEvent } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hook'
import { updateAvatar } from '../../app/slices/authSlice'
import UserAvatar from '../common/UserAvatar'
import { useToast } from '../common/Toast'
import { AVATAR_PRESETS, imageFileToAvatar, presetValue } from '../../libs/avatar'
import '../../styles/avatar.css'

interface AvatarPickerProps {
    compact?: boolean
}

function AvatarPicker({ compact = false }: AvatarPickerProps) {
    const dispatch = useAppDispatch()
    const { showToast } = useToast()
    const user = useAppSelector((state) => state.auth.user)
    const fileRef = useRef<HTMLInputElement>(null)
    const [busy, setBusy] = useState(false)

    if (!user) return null
    const current = user.avatar ?? null

    async function save(value: string | null, successMessage: string) {
        setBusy(true)
        const result = await dispatch(updateAvatar(value))
        setBusy(false)
        if (updateAvatar.fulfilled.match(result)) showToast(successMessage, 'success')
        else showToast(result.payload ?? 'Không cập nhật được ảnh đại diện', 'error')
    }

    async function handleFile(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0]
        event.target.value = '' // cho phép chọn lại cùng một file
        if (!file) return
        try {
            const dataUrl = await imageFileToAvatar(file)
            await save(dataUrl, 'Đã cập nhật ảnh đại diện')
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Không đọc được ảnh', 'error')
        }
    }

    return (
        <div className={`avatar-picker ${compact ? 'avatar-picker--compact' : ''}`}>
            <div className="avatar-picker__current">
                <UserAvatar user={user} size={compact ? 56 : 84} />
                <div className="avatar-picker__text">
                    <p>Chọn một kiểu có sẵn hoặc tải ảnh của bạn lên. Ảnh JPG, PNG hoặc WEBP tối đa 5MB, sẽ được cắt vuông tự động.</p>
                    <div className="avatar-picker__actions">
                        <button type="button" className="btn-solid" disabled={busy} onClick={() => fileRef.current?.click()}>
                            {busy ? 'Đang lưu...' : 'Tải ảnh lên'}
                        </button>
                        {current && (
                            <button type="button" className="btn-ghost" disabled={busy} onClick={() => save(null, 'Đã dùng lại chữ cái đầu của tên')}>
                                Dùng chữ cái đầu
                            </button>
                        )}
                    </div>
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={handleFile} />
                </div>
            </div>

            <div className="avatar-picker__styles" role="radiogroup" aria-label="Kiểu ảnh đại diện">
                {AVATAR_PRESETS.map((preset) => {
                    const value = presetValue(preset.id)
                    const selected = current === value
                    return (
                        <button
                            key={preset.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            aria-label={preset.label}
                            title={preset.label}
                            className={`avatar-picker__style ${selected ? 'is-on' : ''}`}
                            disabled={busy}
                            onClick={() => { if (!selected) save(value, `Đã đổi sang kiểu “${preset.label}”`) }}
                        >
                            <UserAvatar user={{ fullName: user.fullName, avatar: value }} size={compact ? 36 : 46} />
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

export default AvatarPicker
