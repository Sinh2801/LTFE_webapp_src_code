import express, { type Request, type Response } from 'express'
import dotenv from 'dotenv'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { GoogleGenAI } from '@google/genai'
import type { Product } from './src/libs/types'

dotenv.config()

const require = createRequire(import.meta.url)
const jsonServer = require('json-server')

const app = jsonServer.create()
const router = jsonServer.router('db.json')
const middlewares = jsonServer.defaults()

// SDK tự động đọc GEMINI_API_KEY từ file .env
const ai = new GoogleGenAI({})

app.use(middlewares)
app.use(express.json())

interface ChatInput {
    role?: string
    text?: string
}

function buildCatalogPrompt(): string {
    try {
        const raw = fs.readFileSync('db.json', 'utf-8')
        const db = JSON.parse(raw) as { products?: Product[] }

        const products: Product[] = Array.isArray(db.products) ? db.products : []
        if (products.length === 0) return ''

        const list = products
            .filter((p) => p.status !== 'hidden')
            .map((p) => {
                const price = (p.salePrice ?? p.price ?? 0).toLocaleString('vi-VN')
                const techs = Array.isArray(p.technologies) ? p.technologies.join(', ') : ''
                return `- [${p.code || p.id}] ${p.title} | Danh mục: ${p.category} | Giá: ${price}đ | Công nghệ: ${techs} | Link: /products/${p.id}`
            })
            .join('\n')

        return `\nDanh sách mã nguồn đang bán trên sàn:\n${list}`
    } catch {
        return ''
    }
}

const BASE_INSTRUCTION = `
Bạn là trợ lý tư vấn bán hàng của sàn mã nguồn SourceCodeTST.
Thông tin chung:
- Chính sách: Mua 1 lần tải lại không giới hạn, bảo hành 30 ngày, có file README hướng dẫn cài đặt chi tiết.
Quy tắc trả lời:
- Tiếng Việt tự nhiên, ngắn gọn, đi thẳng vào trọng tâm, chỉ tư vấn đúng các sản phẩm có trong danh sách của sàn.
- Khi nhắc tới hoặc gợi ý bất kỳ sản phẩm nào, BẮT BUỘC chèn kèm link dẫn tới trang chi tiết của sản phẩm đó theo đúng định dạng Markdown: [Tên sản phẩm](/products/id) (ví dụ: [Amazonza Spa](/products/product-spa-demo)). Tuyệt đối không tự bịa ra đường dẫn khác.`

app.post('/chat', async (req: Request, res: Response) => {
    try {
        const body = req.body as { messages?: ChatInput[] }
        const messages: ChatInput[] = Array.isArray(body?.messages) ? body.messages : []
        if (messages.length === 0) {
            return res.status(400).json({ success: false, message: 'Thiếu nội dung tin nhắn' })
        }

        const contents = messages.map((msg) => ({
            role: msg.role === 'bot' ? 'model' : 'user',
            parts: [{ text: String(msg.text ?? '') }],
        }))

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents,
            config: {
                systemInstruction: BASE_INSTRUCTION + buildCatalogPrompt(),
                temperature: 0.6,
            },
        })

        return res.json({
            success: true,
            data: { reply: response.text ?? 'Xin lỗi, mình chưa thể trả lời câu hỏi này.' },
        })
    } catch (error) {
        console.error('[Gemini Chat Error]:', error)
        return res.status(500).json({
            success: false,
            message: 'Trợ lý AI đang bận, bạn thử lại sau giây lát nhé.',
        })
    }
})

app.use(router)

const PORT = 3001
app.listen(PORT, () => {
    console.log(`API & AI Server đang chạy tại http://localhost:${PORT}`)
})