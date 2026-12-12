import {type FormEvent, type ReactNode, useEffect, useRef, useState} from 'react'
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { chatService } from '../../libs/services'
import type { ChatMessage } from '../../libs/types'
import {Link} from "react-router-dom";

const WELCOME_MESSAGE: ChatMessage = {
    id: 'welcome',
    role: 'bot',
    text: 'Xin chào! Mình là trợ lý AI của SourceCodeTST. Bạn đang tìm mã nguồn theo công nghệ hay tầm giá nào?',
    createdAt: new Date().toISOString(),
}

const SUGGESTED_PROMPTS = [
    'Tư vấn mã nguồn React',
    'Code nào dưới 1 triệu?',
    'Có source game Unity nào?',
]

function renderMessageText(text: string): ReactNode {
    const linkPattern = /\[([^\]]+)\]\(((?:\/|https?:\/\/)[^\s)]+)\)/g
    const nodes: ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = linkPattern.exec(text)) !== null) {
        if (match.index > lastIndex) {
            nodes.push(text.slice(lastIndex, match.index))
        }

        const [, label, href] = match
        if (href.startsWith('/')) {
            nodes.push(
                <Link key={`${href}-${match.index}`} to={href} className="chat-link">
                    {label}
                </Link>)
        } else {
            nodes.push(
                <a key={`${href}-${match.index}`} href={href} target="_blank" rel="noopener noreferrer" className="chat-link">
                    {label}
                </a>)
        }

        lastIndex = linkPattern.lastIndex
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex))
    }

    return nodes.length > 0 ? nodes : text
}

export function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false)
    const [input, setInput] = useState('')
    const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
    const [isTyping, setIsTyping] = useState(false)

    const bottomRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        if (!isOpen) return
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, isTyping, isOpen])

    const sendMessage = async (rawText: string) => {
        const text = rawText.trim()
        if (!text || isTyping) return

        const userMsg: ChatMessage = {
            id: `u-${Date.now()}`,
            role: 'user',
            text,
            createdAt: new Date().toISOString(),
        }

        const historyForApi = [...messages, userMsg]
            .filter((m) => m.id !== 'welcome' && !m.error)
            .map(({ role, text: content }) => ({ role, text: content }))

        setMessages((prev) => [...prev, userMsg])
        setInput('')
        setIsTyping(true)

        try {
            const reply = await chatService.send(historyForApi)
            const botMsg: ChatMessage = {
                id: `b-${Date.now()}`,
                role: 'bot',
                text: reply,
                createdAt: new Date().toISOString(),
            }
            setMessages((prev) => [...prev, botMsg])
        } catch (err) {
            const errorText = err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.'
            setMessages((prev) => [...prev,
                {
                    id: `err-${Date.now()}`,
                    role: 'bot',
                    text: errorText,
                    createdAt: new Date().toISOString(),
                    error: true,
                },
            ])
        } finally {
            setIsTyping(false)
        }
    }

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault()
        void sendMessage(input)
    }

    return (
        <div className="chat-widget">
            {isOpen && (
                <section className="chat-panel" aria-label="Trợ lý tư vấn AI">
                    <header className="chat-panel__header">
                        <div className="chat-panel__title">
                            <span className="chat-panel__avatar">
                                <Bot size={18} />
                            </span>
                            <div>
                                <h3>Trợ lý SourceCodeTST</h3>
                                <p>Tư vấn mã nguồn trực tuyến</p>
                            </div>
                        </div>
                        <button type="button" className="chat-panel__close" aria-label="Đóng khung chat" onClick={() => setIsOpen(false)}>
                            <X size={18} />
                        </button>
                    </header>

                    <div className="chat-panel__body">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`chat-bubble chat-bubble--${msg.role} ${msg.error ? 'is-error' : ''}`}>
                                {renderMessageText(msg.text)}
                            </div>
                        ))}

                        {isTyping && (
                            <div className="chat-bubble chat-bubble--bot chat-bubble--typing">
                                Đang tìm mã nguồn phù hợp...
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {messages.length <= 2 && !isTyping && (
                        <div className="chat-panel__suggestions">
                            {SUGGESTED_PROMPTS.map((prompt) => (
                                <button key={prompt} type="button" className="chat-chip" onClick={() => void sendMessage(prompt)}>
                                    <Sparkles size={12} />
                                    <span>{prompt}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    <form className="chat-panel__footer" onSubmit={handleSubmit}>
                        <input type="text" className="chat-panel__input" placeholder="Nhập câu hỏi về mã nguồn..." value={input} disabled={isTyping} onChange={(e) => setInput(e.target.value)}/>
                        <button type="submit" className="chat-panel__send" aria-label="Gửi tin nhắn" disabled={!input.trim() || isTyping}>
                            <Send size={16} />
                        </button>
                    </form>
                </section>
            )}

            <button type="button" className="chat-widget__trigger" aria-label={isOpen ? 'Thu gọn trợ lý AI' : 'Mở trợ lý AI'} onClick={() => setIsOpen((prev) => !prev)}>
                {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
            </button>
        </div>
    )
}

export default ChatWidget