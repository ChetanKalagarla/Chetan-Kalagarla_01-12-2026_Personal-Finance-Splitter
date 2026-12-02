import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../hooks/useAuth'
import { dashboardService } from '../services/dashboardService'


import { Link } from 'react-router-dom'
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Users,
  Receipt,
  Plus,
  ArrowRight,
  Sparkles,
  TrendingUp,
  ShoppingBag,
  Utensils,
  Car,
  CircleDollarSign,
  Zap,
} from 'lucide-react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

const colorMap = {
  violet: 'bg-violet-50 text-violet-600',
  orange: 'bg-orange-50 text-orange-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  blue: 'bg-blue-50 text-blue-600',
}

function Dashboard() {
  const { token, user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    if (!token) return

    setLoading(true)
    setError('')
    setData(null)

    try {
      const result = await dashboardService.getDashboard(token)
      setData(result)
    } catch (err) {
      setError(err.message || 'Unable to load dashboard')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const money = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(value || 0))

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
        <h3 className="font-bold text-slate-900">
          Loading your dashboard
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Retrieving your latest financial information...
        </p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8">
        <h3 className="font-bold text-red-600">
          Unable to load dashboard
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          {error || 'No dashboard data available'}
        </p>
        <button
          onClick={loadDashboard}
          className="mt-4 rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    )
  }

  const summary = data.summary

  const summaryCards = [
    {
      title: 'Total Group Expenses',
      amount: money(summary.total_group_expenses),
      detail: `${summary.total_transactions} total transactions`,
      icon: Wallet,
      color: 'violet',
    },
    {
      title: 'You Owe',
      amount: money(summary.you_owe),
      detail: `Across ${summary.groups_with_debt} groups`,
      icon: ArrowUpRight,
      color: 'orange',
    },
    {
      title: 'You Are Owed',
      amount: money(summary.you_are_owed),
      detail: `Across ${summary.groups_with_credit} groups`,
      icon: ArrowDownLeft,
      color: 'emerald',
    },
    {
      title: 'Active Groups',
      amount: String(summary.active_groups).padStart(2, '0'),
      detail: `${summary.total_members} unique members`,
      icon: Users,
      color: 'blue',
    },
  ]

  const monthlyData = (data.monthly_spending || []).map(
    (item) => ({
      ...item,
      amount: Number(item.amount),
    })
  )

  const categoryData = (data.category_breakdown || []).map(
    (item) => ({
      name: item.name,
      value: Number(item.amount),
      percentage: Number(item.percentage),
      color: item.color || '#7C3AED',
    })
  )

  const expenses = (data.recent_transactions || []).map(
    (item) => ({
      id: item.id,
      name: item.title,
      group: item.group,
      date: new Date(
        `${item.date}T00:00:00`
      ).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      amount: money(item.amount),
      status: item.paid_by_you
        ? 'Paid by you'
        : 'Shared expense',
      icon: Receipt,
      color: item.paid_by_you ? 'emerald' : 'violet',
    })
  )

  return (
    <div className="dashboard flex w-full min-w-0 flex-col gap-7">

      {/* Welcome banner */}
      <section className="relative isolate w-full min-w-0 overflow-hidden rounded-3xl bg-[#151b3b] px-5 py-7 text-white shadow-xl sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-12 -top-28 -z-10 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 -z-10 h-60 w-60 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-violet-200">
              <Sparkles size={14} />
              YOUR FINANCIAL OVERVIEW
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome back, {user?.full_name || 'there'}!
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">
              Stay on top of shared expenses, manage group payments and make
              smarter financial decisions.
            </p>
          </div>

          <Link
            to="/expenses"
            className="inline-flex w-fit max-w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:bg-violet-400"
          >
            <Plus size={18} />
            Add New Expense
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 border-t border-white/10 pt-5 sm:grid-cols-3 sm:gap-8">
          <div>
            <p className="text-xs text-slate-400">Your total spending</p>
            <p className="mt-1 text-xl font-bold">â‚¹24,500</p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Monthly activity</p>
            <p className="mt-1 text-xl font-bold">{summary.monthly_transactions} transactions</p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Groups managed</p>
            <p className="mt-1 text-xl font-bold">{summary.groups_managed} groups</p>
          </div>
        </div>
      </section>

      {/* Financial summary */}
      <section className="w-full min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Financial Overview
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Your shared money at a glance
            </p>
          </div>

          <span className="rounded-lg border border-slate-100 bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-sm">
            {data.period}
          </span>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.title}
                className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`rounded-xl p-3 ${colorMap[card.color]}`}>
                    <Icon size={21} />
                  </div>

                  {card.trend && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <TrendingUp size={14} />
                      12.5%
                    </span>
                  )}
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  {card.amount}
                </h3>

                <p className="mt-2 text-xs text-slate-400">
                  {card.detail}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Spending charts */}
      <section className="grid w-full min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Monthly spending chart */}
        <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">
                Spending Activity
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Your group expenses over the last six months
              </p>
            </div>

            <span className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
              Last 6 months
            </span>
          </div>

          <div className="mt-6 h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient
                    id="spendingGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#7566ee" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#7566ee" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0f6"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickFormatter={(value) => `â‚¹${value / 1000}k`}
                />

                <Tooltip
                  formatter={(value) => [
                    `â‚¹${Number(value).toLocaleString('en-IN')}`,
                    'Expenses',
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #edf0f6',
                    fontSize: 12,
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#7566ee"
                  strokeWidth={3}
                  fill="url(#spendingGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense categories */}
        <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-900">
            Expense Categories
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            How your group money is spent
          </p>

          <div className="relative mt-3 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={57}
                  outerRadius={83}
                  paddingAngle={4}
                  stroke="none"
                >
                  {categoryData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => [money(value), 'Expenses']}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs text-slate-400">Total</span>
              <strong className="text-xl text-slate-900">â‚¹24.5k</strong>
            </div>
          </div>

          <div className="mt-3 space-y-3">
            {categoryData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 text-slate-600">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </div>

                <strong className="text-slate-800">
                  {item.percentage.toFixed(1)}%
                </strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent transactions and AI */}
      <section className="grid w-full min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Recent transactions */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
            <div>
              <h3 className="font-bold text-slate-900">
                Recent Transactions
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Your latest shared expenses
              </p>
            </div>

            <Link
              to="/expenses"
              className="flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-800"
            >
              View all <ArrowRight size={15} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">TRANSACTION</th>
                  <th className="px-4 py-3 font-semibold">GROUP</th>
                  <th className="px-4 py-3 font-semibold">DATE</th>
                  <th className="px-4 py-3 font-semibold">AMOUNT</th>
                  <th className="px-5 py-3 font-semibold">STATUS</th>
                </tr>
              </thead>

              <tbody>
                {expenses.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-sm text-slate-500">
                      No expenses recorded yet.
                    </td>
                  </tr>
                )}
                {expenses.map((expense) => {
                  const Icon = expense.icon

                  return (
                    <tr
                      key={expense.id}
                      className="border-t border-slate-100 transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`rounded-lg p-2 ${colorMap[expense.color]}`}>
                            <Icon size={17} />
                          </div>

                          <span className="whitespace-nowrap font-semibold text-slate-800">
                            {expense.name}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-slate-500">
                        {expense.group}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-slate-500">
                        {expense.date}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-800">
                        {expense.amount}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
                            expense.status === 'Paid by you'
                              ? 'bg-emerald-50 text-emerald-700'
                              : expense.status === 'You owe'
                                ? 'bg-orange-50 text-orange-700'
                                : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {expense.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI assistant */}
        <div className="relative min-w-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#24204d] via-[#35276c] to-[#5142a1] p-6 text-white shadow-lg">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-violet-400/20 blur-2xl" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/15 p-3">
                <Sparkles size={23} />
              </div>

              <div>
                <h3 className="font-bold">SplitMate AI</h3>
                <p className="text-xs text-violet-200">
                  Smart Finance Assistant
                </p>
              </div>
            </div>

            <div className="mt-7 rounded-xl border border-white/10 bg-white/10 p-4">
              <div className="flex items-center gap-2 text-teal-300">
                <Zap size={18} />
                <span className="text-xs font-semibold">
                  AI INTEGRATION PENDING
                </span>
              </div>

              <h4 className="mt-3 text-lg font-bold">
                Understand your spending.
              </h4>

              <p className="mt-2 text-sm leading-6 text-violet-100">
                Discover spending patterns and get useful suggestions
                based on your shared expenses.
              </p>
            </div>

            <Link
              to="/ai-insights"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-violet-800 transition hover:bg-violet-100"
            >
              Explore AI Insights <ArrowRight size={16} />
            </Link>

            <p className="mt-4 text-center text-xs text-violet-200">
              Live AI insights will be available in a future update.
            </p>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section className="grid w-full min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
        <Link
          to="/groups"
          className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">
            <Users size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">
              GROUP MANAGEMENT
            </p>

            <h4 className="mt-1 font-bold text-slate-900">
              Manage your groups
            </h4>
          </div>

          <ArrowRight size={18} className="shrink-0 text-slate-400" />
        </Link>

        <Link
          to="/settlements"
          className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="shrink-0 rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <CircleDollarSign size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">
              PAYMENT MANAGEMENT
            </p>

            <h4 className="mt-1 font-bold text-slate-900">
              Manage settlements
            </h4>
          </div>

          <ArrowRight size={18} className="shrink-0 text-slate-400" />
        </Link>
      </section>

    </div>
  )
}

export default Dashboard

