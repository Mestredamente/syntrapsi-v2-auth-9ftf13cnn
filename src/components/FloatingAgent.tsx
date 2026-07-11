import { useState, useRef, useEffect } from 'react'
import { Bot, X, Send, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import pb from '@/lib/pocketbase/client'
import { streamAgentChat, displayableMessages, DisplayMessage } from '@/lib/skipAi'

export function FloatingAgent() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [convId, setConvId] = useState<string | null>(null)
  const abortCtrl = useRef<AbortController | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const loadHistory = async () => {
    if (!convId) return
    try {
      const res = await fetch(
        `${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/chats/${convId}/messages`,
        {
          headers: { Authorization: pb.authStore.token },
        },
      )
      if (!res.ok) return
      const payload = await res.json()
      setMessages(displayableMessages(payload.messages || []).reverse())
    } catch {
      /* intentionally ignored */
    }
  }

  useEffect(() => {
    if (open && convId && messages.length === 0) loadHistory()
  }, [open, convId])

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const currentInput = input.trim()
    setInput('')
    const tempId = crypto.randomUUID()

    setMessages((prev) => [
      ...prev,
      { id: tempId, role: 'user', content: currentInput, created: new Date().toISOString() },
    ])

    abortCtrl.current = new AbortController()
    setLoading(true)

    try {
      const res = await fetch(`${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/ask-stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: pb.authStore.token },
        body: JSON.stringify({ message: currentInput, conversation_id: convId }),
        signal: abortCtrl.current.signal,
      })

      let assistantId = crypto.randomUUID()
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: 'assistant', content: '', created: new Date().toISOString() },
      ])

      const result = await streamAgentChat(res, {
        onChunk: (_, full) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: full } : m)),
          )
        },
        signal: abortCtrl.current.signal,
      })

      setConvId(res.headers.get('X-Conversation-Id') ?? result.conversation_id)
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, id: result.message_id, citations: result.citations } : m,
        ),
      )
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {open && (
        <Card className="fixed bottom-20 md:bottom-6 right-4 md:right-6 w-[350px] h-[500px] shadow-2xl flex flex-col z-50 animate-slide-up overflow-hidden border-border bg-card">
          <div className="bg-primary p-4 flex justify-between items-center text-primary-foreground">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <h3 className="font-semibold">Syntra Advisor</h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              className="text-primary-foreground hover:bg-primary/80"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <p className="text-center text-muted-foreground text-sm mt-10">
                Olá! Sou seu assistente clínico. Como posso ajudar com suas anotações ou pacientes
                hoje?
              </p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-lg text-sm ${m.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-muted text-foreground rounded-tl-none'}`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
          </div>

          <div className="p-3 border-t bg-card flex gap-2">
            <Input
              placeholder="Pergunte sobre seus pacientes..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              disabled={loading}
            />
            <Button size="icon" onClick={sendMessage} disabled={!input.trim() || loading}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}

      {!open && (
        <Button
          onClick={() => setOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 w-14 h-14 rounded-full shadow-lg z-40 animate-fade-in"
          size="icon"
        >
          <Bot className="w-6 h-6" />
        </Button>
      )}
    </>
  )
}
