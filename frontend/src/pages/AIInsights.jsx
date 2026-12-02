
import { useState } from 'react'
import {
  Sparkles,
  Send,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  Wallet,
  MessageCircle,
  Bot,
  User,
  ArrowRight,
  BrainCircuit,
  Receipt,
} from 'lucide-react'

const insights = [
  {
    title: 'Food Expenses',
    description: 'Food is your highest spending category in the sample data.',
    detail: 'Consider setting a shared food budget for your groups.',
    icon: Receipt,
    color: 'bg-orange-100 text-orange-600',
  },
  {
    title: 'Monthly Spending',
    description: 'Your sample December spending is higher than November.',
    detail: 'Review recent expenses to understand the increase.',
    icon: TrendingUp,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    title: 'Pending Payments',
    description: 'You have payments to make and payments to receive.',
    detail: 'Review your Settlements page to keep balances updated.',
    icon: Wallet,
    color: 'bg-emerald-100 text-emerald-600',
  },
]

const suggestions = [
  'Summarize my spending',
  'Which category costs the most?',
  'How can I reduce group expenses?',
]

function AIInsights() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your SplitMate AI assistant. I can help you understand shared expenses and spending patterns. What would you like to know?',
    },
  ])

  function handleSend(event) {
    event.preventDefault()

    const question = message.trim()
    if (!question) return

    setMessages((current) => [
      ...current,
      { role: 'user', text: question },
      {
        role: 'assistant',
        text: 'Thanks for your question! AI-powered financial analysis will be connected through our backend. Once connected, I will analyze your actual expense records and provide personalized insights.',
      },
    ])

    setMessage('')
  }

  function handleSuggestion(value) {
    setMessage(value)
  }

  return (
    <div className="space-y-6">

      {/* Heading */}
      <section>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
            <Sparkles size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              AI Finance Insights
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Understand spending patterns with intelligent assistance.
            </p>
          </div>
        </div>
      </section>

      {/* AI Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-indigo-100">
              <BrainCircuit size={20} />
              <span className="text-sm font-semibold">
                SMART FINANCE ASSISTANT
              </span>
            </div>

            <h3 className="mt-3 text-2xl font-bold">
              Make better decisions with your expense data.
            </h3>

            <p className="mt-2 text-sm leading-6 text-indigo-100">
              Ask questions about spending, identify trends and get
              suggestions for managing shared expenses.
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 p-5">
            <Sparkles size={42} />
          </div>
        </div>
      </section>

      {/* Insight Cards */}
      <section>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900">
            Smart Spending Insights
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Highlights based on the current demonstration data.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {insights.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className={`inline-flex rounded-xl p-3 ${item.color}`}>
                  <Icon size={22} />
                </div>

                <h4 className="mt-4 font-bold text-slate-900">
                  {item.title}
                </h4>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.description}
                </p>

                <div className="mt-4 rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
                    <Lightbulb size={15} />
                    Suggestion
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-600">
                    {item.detail}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Chat Assistant */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
            <Bot size={22} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Chat with SplitMate AI
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Expense assistant demonstration
            </p>
          </div>

          <span className="ml-auto rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            Demo mode
          </span>
        </div>

        <div className="flex min-h-[320px] flex-col gap-4 bg-slate-50 p-5">
          {messages.map((item, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                item.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`rounded-xl p-2 ${
                  item.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-violet-100 text-violet-700'
                }`}
              >
                {item.role === 'user'
                  ? <User size={18} />
                  : <Bot size={18} />}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl p-4 text-sm leading-6 ${
                  item.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700'
                }`}
              >
                {item.text}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 p-5">
          <p className="mb-3 text-xs font-semibold text-slate-500">
            TRY ASKING
          </p>

          <div className="mb-4 flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => handleSuggestion(suggestion)}
                className="rounded-full border border-slate-200 px-3 py-2 text-xs text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 px-4 focus-within:border-indigo-500">
              <MessageCircle size={19} className="text-slate-400" />
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ask something about your expenses..."
                className="w-full py-3 text-sm outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!message.trim()}
              className="rounded-xl bg-indigo-600 px-4 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send size={19} />
            </button>
          </form>
        </div>
      </section>

      {/* Feature Information */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
            <Sparkles size={21} />
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">
              Smart Expense Assistant
            </h4>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Convert natural language expense descriptions into structured
              expense details for user confirmation.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
            <TrendingDown size={21} />
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">
              Smart Spending Insights
            </h4>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Analyze expense history to identify trends and provide
              useful spending recommendations.
            </p>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-slate-400">
        <ArrowRight size={14} />
        AI responses are currently demonstrations, not live AI-generated analysis.
      </div>
    </div>
  )
}

export default AIInsights
