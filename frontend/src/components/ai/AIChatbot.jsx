import { useState, useRef } from 'react'
import { Bot, Send, Sparkles, Trash2, Loader2, ShieldCheck } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { useAuth } from '../../hooks/useAuth'
import { aiService } from '../../services/aiService'

const questions = [
  'How much money am I owed?',
  'What is my personal spending?',
  'Which is my highest spending category?',
  'Give me budgeting tips',
  'How can I save money?',
]

const welcome = {
  role: 'assistant',
  content: 'Hello! I am SplitMate AI. Ask me about your expenses, balances, spending categories or budgeting tips.',
  mode: 'local',
}

export default function AIChatbot() {
  const { token } = useAuth()
  const [messages, setMessages] = useState([welcome])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const busy = useRef(false)

  async function sendMessage(value) {
    const message = value.trim()
    if (!message || busy.current || !token) return

    busy.current = true
    setLoading(true)
    setError('')
    setInput('')

    setMessages(prev => [
      ...prev,
      { role: 'user', content: message },
    ])

    try {
      const response = await aiService.chat(token, message)

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: response.answer,
          mode: response.mode,
        },
      ])
    } catch (err) {
      setError(err.message || 'Unable to get a response.')
      setInput(message)
    } finally {
      busy.current = false
      setLoading(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="flex items-center justify-between bg-gradient-to-r from-violet-700 to-indigo-600 p-6 text-white">
        <div className="flex items-center gap-4">
          <Bot size={36} />
          <div>
            <h2 className="text-xl font-bold">SplitMate AI Assistant</h2>
            <p className="text-sm text-violet-100">
              Powered by Gemini and live financial data
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          title="Clear chat"
          onClick={() => {
            setMessages([welcome])
            setInput('')
            setError('')
          }}
          className="rounded-xl bg-white/20 p-3"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="flex items-center gap-2 bg-emerald-50 px-5 py-3 text-xs text-emerald-700">
        <ShieldCheck size={18} />
        Private financial records stay within SplitMate.
      </div>

      <div className="h-[420px] space-y-4 overflow-y-auto bg-slate-50 p-5">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === 'user'
                ? 'justify-end'
                : 'justify-start'
            }`}
          >
            <div className={`max-w-[85%] rounded-2xl p-4 text-sm ${
              message.role === 'user'
                ? 'bg-violet-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700'
            }`}>
              {message.role === 'assistant' && (
                <div className="mb-2 flex items-center gap-2 text-xs font-bold text-violet-600">
                  <Sparkles size={15} />
                  {message.mode === 'gemini'
                    ? 'Gemini AI'
                    : message.mode === 'live_data'
                    ? 'Verified Financial Data'
                    : message.mode === 'fallback'
                    ? 'Offline Guidance'
                    : 'SplitMate AI'}
                </div>
              )}

              {message.role === 'assistant' ? (
                <div className="break-words leading-relaxed [&_p]:mb-2 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5 [&_h3]:font-bold">
                  <ReactMarkdown skipHtml>
                    {message.content}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-violet-600">
            <Loader2 className="animate-spin" size={20} />
            Preparing your response...
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-4 border-t p-5">
        <p className="text-xs font-bold uppercase text-slate-500">
          Suggested questions
        </p>

        <div className="flex flex-wrap gap-2">
          {questions.map(question => (
            <button
              key={question}
              type="button"
              disabled={loading || !token}
              onClick={() => sendMessage(question)}
              className="rounded-full border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-medium text-violet-700 hover:bg-violet-100 disabled:opacity-50"
            >
              {question}
            </button>
          ))}
        </div>

        <form
          onSubmit={event => {
            event.preventDefault()
            sendMessage(input)
          }}
          className="flex gap-3"
        >
          <input
            value={input}
            onChange={event => setInput(event.target.value)}
            maxLength={1000}
            disabled={loading || !token}
            placeholder="Ask about your finances..."
            aria-label="Ask SplitMate AI"
            className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
          />

          <button
            type="submit"
            disabled={loading || !input.trim() || !token}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            <Send size={18} />
            Send
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          AI guidance is educational and may contain mistakes.
        </p>
      </div>
    </section>
  )
}
