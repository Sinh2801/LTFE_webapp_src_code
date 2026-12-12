import type { Product } from './types'

export interface BuildModule {
    id: string
    name: string
    description: string
    price: number
    technologies: string[]
    requires: string[]
}

export interface SupportPlan {
    id: string
    name: string
    description: string
    price: number
}

export interface LicenseTier {
    id: string
    name: string
    description: string
    price: number
}

export type Selection = string[]

export function missingRequirements(module: BuildModule, selected: Selection, all: BuildModule[]): BuildModule[] {
    return module.requires
        .filter((id) => !selected.includes(id))
        .flatMap((id) => {
            const found = all.find((item) => item.id === id)
            return found ? [found] : []
        })
}

function removeWithDependents(selected: Selection, id: string, all: BuildModule[]): Selection {
    let result = selected.filter((item) => item !== id)
    for (const module of all) {
        if (result.includes(module.id) && module.requires.includes(id)) {
            result = removeWithDependents(result, module.id, all)
        }
    }
    return result
}
export function toggleModule(selected: Selection, id: string, all: BuildModule[]): Selection {
    if (selected.includes(id)) return removeWithDependents(selected, id, all)

    const module = all.find((item) => item.id === id)
    if (!module) return selected
    if (missingRequirements(module, selected, all).length > 0) return selected
    return [...selected, id]
}

export function withDependencies(selected: Selection, all: BuildModule[]): Selection {
    const result = [...selected]
    let changed = true
    while (changed) {
        changed = false
        for (const id of [...result]) {
            const module = all.find((item) => item.id === id)
            if (!module) continue
            for (const required of module.requires) {
                if (!result.includes(required)) {
                    result.push(required)
                    changed = true
                }
            }
        }
    }
    return result
}

export function calcTotal(
    product: Product,
    selected: Selection,
    all: BuildModule[],
    support?: SupportPlan,
    license?: LicenseTier,
): number {
    const base = product.salePrice ?? product.price
    const modules = selected.reduce((sum, id) => sum + (all.find((item) => item.id === id)?.price ?? 0), 0)
    return base + modules + (support?.price ?? 0) + (license?.price ?? 0)
}


export function completionPercent(selected: Selection, all: BuildModule[]): number {
    if (all.length === 0) return 0
    return Math.round((selected.length / all.length) * 100)
}

const formatVnd = (value: number) => `${value.toLocaleString('vi-VN')}đ`

export interface PriceLine {
    label: string
    amount: number
}

export function buildBreakdown(
    product: Product,
    selected: Selection,
    all: BuildModule[],
    support?: SupportPlan,
    license?: LicenseTier,
): PriceLine[] {
    const lines: PriceLine[] = [{ label: `Giá sản phẩm: ${product.title}`, amount: product.salePrice ?? product.price }]
    if (license) lines.push({ label: `Giấy phép: ${license.name}`, amount: license.price })
    for (const id of selected) {
        const module = all.find((item) => item.id === id)
        if (module) lines.push({ label: module.name, amount: module.price })
    }
    if (support) lines.push({ label: `Gói hỗ trợ: ${support.name}`, amount: support.price })
    return lines
}


export function buildSummary(
    product: Product,
    selected: Selection,
    all: BuildModule[],
    support?: SupportPlan,
    license?: LicenseTier,
): string {
    const lines = [`Cấu hình gói – ${product.title}`, '']
    if (license) lines.push(`Giấy phép: ${license.name} (${license.price > 0 ? `+${formatVnd(license.price)}` : 'miễn phí'})`)
    lines.push('')
    lines.push('Tính năng đã chọn:')
    if (selected.length === 0) {
        lines.push('  (chưa chọn tính năng nào)')
    } else {
        for (const id of selected) {
            const module = all.find((item) => item.id === id)
            if (module) lines.push(`  - ${module.name} (+${formatVnd(module.price)})`)
        }
    }
    lines.push('')
    lines.push(`Gói hỗ trợ: ${support ? `${support.name} (+${formatVnd(support.price)})` : 'Không'}`)
    lines.push(`Tổng tạm tính: ${formatVnd(calcTotal(product, selected, all, support, license))}`)
    return lines.join('\n')
}
