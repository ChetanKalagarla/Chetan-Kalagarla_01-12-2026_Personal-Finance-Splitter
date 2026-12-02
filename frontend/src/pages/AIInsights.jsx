import AIChatbot from '../components/ai/AIChatbot'
import { useState, useEffect, useCallback } from 'react'
import {
  Sparkles,
  Brain,
  Wallet,
  TrendingUp,
  Receipt,
  AlertTriangle,
  CheckCircle,
  Info,
  RefreshCw,
  ShieldCheck,
  Target,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'
import { aiService } from '../services/aiService'

const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value || 0))

const styles = {
  warning: {
    icon: AlertTriangle,
    color: 'bg-amber-50 text-amber-600',
    label: 'Needs attention',
  },
  success: {
    icon: CheckCircle,
    color: 'bg-emerald-50 text-emerald-600',
    label: 'Positive',
  },
  info: {
    icon: Info,
    color: 'bg-indigo-50 text-indigo-600',
    label: 'Insight',
  },
}

function AIInsights() {
  const { token } = useAuth()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [updatedAt, setUpdatedAt] = useState(null)

  const loadInsights = useCallback(async () => {
    if (!token) return

    setLoading(true)
    setError('')
    setData(null)

    try {
      const response = await aiService.getInsights(token)
      setData(response)
      setUpdatedAt(new Date())
    } catch (err) {
      setError(err.message || 'Unable to generate insights')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadInsights()
  }, [loadInsights])

  const summary = data?.summary || {}
  const insights = data?.insights || []

  const filteredInsights = insights.filter(
    item => filter === 'all' || item.category === filter
  )

  const cards = [
    {
      label: 'Group Spending',
      value: money(summary.total_group_spending),
      icon: Wallet,
      color: 'text-violet-600',
    },
    {
      label: 'Personal Spending',
      value: money(summary.personal_spending),
      icon: Receipt,
      color: 'text-indigo-600',
    },
    {
      label: 'You Owe',
      value: money(summary.you_owe),
      icon: AlertTriangle,
      color: 'text-orange-600',
    },
    {
      label: 'You Are Owed',
      value: money(summary.you_are_owed),
      icon: TrendingUp,
      color: 'text-emerald-600',
    },
  ]

  return (
    <div className="space-y-6">

      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-800 p-8 text-white shadow-xl">

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold">
              <Sparkles size={16} />
              FINANCIAL INTELLIGENCE
            </div>

            <h2 className="text-3xl font-bold">
              Smart Finance AI
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-200">
              Understand your spending patterns, discover
              financial insights and manage shared expenses
              with personalized recommendations.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs text-indigo-200">
              <ShieldCheck size={16} />
              Private rule-based analysis
            </div>
          </div>

          <div className="rounded-3xl bg-white/10 p-7">
            <Brain size={64} />
          </div>

        </div>

        <button
          onClick={loadInsights}
          disabled={loading}
          className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-900 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? 'animate-spin' : ''}
          />
          {loading ? 'Analyzing...' : 'Generate Insights'}
        </button>

      </section>

      {loading && (
        <section className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <Brain
            size={36}
            className="mx-auto animate-pulse text-violet-600"
          />
          <p className="mt-4 font-semibold text-slate-700">
            Analyzing your financial data...
          </p>
        </section>
      )}

      {error && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={loadInsights}
            className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm text-white"
          >
            Retry
          </button>
        </section>
      )}

      <AIChatbot />

      {!loading && !error && data && (
        <>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(item => {
              const Icon = item.icon

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <Icon size={24} className={item.color} />

                  <p className="mt-3 text-sm text-slate-500">
                    {item.label}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {item.value}
                  </h3>
                </div>
              )
            })}
          </section>

          <section className="rounded-2xl border border-violet-200 bg-violet-50 p-6">

            <div className="flex items-center gap-3">
              <Target size={26} className="text-violet-600" />

              <div>
                <h3 className="font-bold text-violet-900">
                  Suggested Group Spending Target
                </h3>

                <p className="mt-1 text-sm text-violet-700">
                  {summary.suggested_group_spending_target == null
                    ? 'More spending history is required.'
                    : money(summary.suggested_group_spending_target)}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs text-violet-700">
              Six-month group average: {money(summary.average_monthly_spending)}
            </p>

          </section>

          <section className="space-y-4">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Personalized Insights
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {insights.length} insights generated from live data
                </p>
              </div>

              <select
                value={filter}
                onChange={event => setFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
              >
                <option value="all">All Insights</option>
                <option value="spending">Spending</option>
                <option value="settlement">Settlements</option>
                <option value="personal">Personal</option>
                <option value="trend">Trends</option>
                <option value="budget">Budget</option>
                <option value="general">General</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

              {filteredInsights.map((item, index) => {
                const style = styles[item.severity] || styles.info
                const Icon = style.icon

                return (
                  <article
                    key={`${item.category}-${index}`}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-start gap-4">

                      <div className={`rounded-xl p-3 ${style.color}`}>
                        <Icon size={23} />
                      </div>

                      <div className="flex-1">
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          {style.label}
                        </span>

                        <h4 className="mt-1 font-bold text-slate-900">
                          {item.title}
                        </h4>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {item.message}
                        </p>
                      </div>

                    </div>

                    <div className="mt-5 rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-bold text-indigo-600">
                        RECOMMENDATION
                      </p>

                      <p className="mt-2 text-sm leading-6 text-slate-700">
                        {item.recommendation}
                      </p>
                    </div>

                  </article>
                )
              })}

            </div>

            {filteredInsights.length === 0 && (
              <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
                No insights available for this category.
              </div>
            )}

          </section>

          <section className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
            <ShieldCheck size={24} className="text-emerald-600" />

            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Transparent Financial Intelligence
              </h4>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Insights are generated using deterministic
                financial rules. Gemini provides general financial advice
                without receiving private financial records. Recommendations are informational.
              </p>

              {updatedAt && (
                <p className="mt-2 text-xs text-slate-400">
                  Last analyzed: {updatedAt.toLocaleString('en-IN')}
                </p>
              )}
            </div>
          </section>

        </>
      )}

    </div>
  )
}

export default AIInsights

