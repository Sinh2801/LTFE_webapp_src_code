export interface AvatarPreset {
    id: string
    label: string
    from: string
    to: string
    glyph?: string
}

export const AVATAR_PRESETS: AvatarPreset[] = [
    { id: 'initial', label: 'Chữ cái đầu xanh', from: '#09318d', to: '#2563eb' },
    { id: 'ocean', label: 'Đại dương', from: '#0ea5e9', to: '#2563eb', glyph: 'M8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14' },
    { id: 'sunset', label: 'Hoàng hôn', from: '#fb923c', to: '#ef4444', glyph: 'M13 2 4 14h7l-1 8 9-12h-7z' },
    { id: 'forest', label: 'Rừng xanh', from: '#22c55e', to: '#0f766e', glyph: 'M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7' },
    { id: 'violet', label: 'Tím mộng', from: '#8b5cf6', to: '#ec4899', glyph: 'm12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z' },
    { id: 'slate', label: 'Đá đen', from: '#475569', to: '#0f172a', glyph: 'M12 2 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10' },
    { id: 'gold', label: 'Hổ phách', from: '#facc15', to: '#f97316', glyph: 'M12 3c3.5 2.5 5 6 4.5 10L12 17l-4.5-4C7 9 8.5 5.5 12 3zM12 17v4' },
    { id: 'mint', label: 'Bạc hà', from: '#2dd4bf', to: '#06b6d4', glyph: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z' },
    { id: 'rose', label: 'Hồng phấn', from: '#f43f5e', to: '#be123c', glyph: 'M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z' },
]

const PRESET_PREFIX = 'preset:'
const DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/

export const AVATAR_MAX_CHARS = 300_000
export const AVATAR_UPLOAD_MAX_BYTES = 5 * 1024 * 1024
const AVATAR_SIZE = 256

export function presetValue(id: string): string {
    return `${PRESET_PREFIX}${id}`
}

export function getAvatarPreset(value: string): AvatarPreset | undefined {
    if (!value.startsWith(PRESET_PREFIX)) return undefined
    const id = value.slice(PRESET_PREFIX.length)
    return AVATAR_PRESETS.find((preset) => preset.id === id)
}

export function isImageAvatar(value: string): boolean {
    return value.startsWith('data:image/')
}

export function validateAvatar(value: string | null): string | null {
    if (value === null) return null
    if (value.startsWith(PRESET_PREFIX)) return getAvatarPreset(value) ? null : 'Kiểu ảnh đại diện không tồn tại'
    if (value.length > AVATAR_MAX_CHARS) return 'Ảnh đại diện quá lớn, vui lòng chọn ảnh khác'
    if (!DATA_URL_RE.test(value)) return 'Định dạng ảnh không được hỗ trợ (JPG, PNG, WEBP)'
    return null
}

function loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file)
        const image = new Image()
        image.onload = () => {
            URL.revokeObjectURL(url)
            resolve(image)
        }
        image.onerror = () => {
            URL.revokeObjectURL(url)
            reject(new Error('Không đọc được ảnh, vui lòng thử ảnh khác'))
        }
        image.src = url
    })
}

export async function imageFileToAvatar(file: File): Promise<string> {
    if (!file.type.startsWith('image/')) throw new Error('Vui lòng chọn file ảnh (JPG, PNG, WEBP)')
    if (file.size > AVATAR_UPLOAD_MAX_BYTES) throw new Error('Ảnh tối đa 5MB')

    const image = await loadImage(file)
    const side = Math.min(image.naturalWidth, image.naturalHeight)
    const sx = (image.naturalWidth - side) / 2
    const sy = (image.naturalHeight - side) / 2

    const canvas = document.createElement('canvas')
    canvas.width = AVATAR_SIZE
    canvas.height = AVATAR_SIZE
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh')

    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE)
    context.drawImage(image, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE)

    for (const quality of [0.9, 0.8, 0.7]) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality)
        if (dataUrl.length <= AVATAR_MAX_CHARS) return dataUrl
    }
    throw new Error('Không nén được ảnh, vui lòng chọn ảnh khác')
}
