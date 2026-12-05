import { useCallback, useEffect, useState } from 'react'

export default function useAPI<T>(url: string | null) {
    const [data, setData] = useState<T | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        if (!url) {
            setLoading(false)
            return
        }

        const controller = new AbortController()
        setLoading(true)
        setError(null)

        fetch(url, { signal: controller.signal })
            .then(async (res) => {
                if (!res.ok) throw new Error(`Không tải được dữ liệu (lỗi ${res.status})`)
                setData((await res.json()) as T)
            })
            .catch((err: unknown) => {
                if (err instanceof DOMException && err.name === 'AbortError') return
                setData(null)
                setError(err instanceof Error ? err.message : 'Lỗi khi tải dữ liệu')
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })

        return () => controller.abort()
    }, [url, reloadKey])

    const refetch = useCallback(() => setReloadKey((key) => key + 1), [])

    return { data, loading, error, refetch }
}
