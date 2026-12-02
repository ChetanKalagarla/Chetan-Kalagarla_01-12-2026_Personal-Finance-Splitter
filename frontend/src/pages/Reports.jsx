import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../hooks/useAuth'
import { reportService } from '../services/reportService'

import {
  ChartColumnIncreasing,
  TrendingUp,
  Wallet,
  Receipt,
  PieChart,
  CalendarDays,
  ArrowDownToLine,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts'

function Reports() {
  const { token } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadReports = useCallback(async () => {
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const response = await reportService.getReports(token)
      setData(response)
    } catch (err) {
      setError(err.message || 'Unable to load reports')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadReports()
  }, [loadReports])

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        Loading live financial reports...
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-red-600">
          {error || 'Reports unavailable'}
        </p>
        <button
          onClick={loadReports}
          className="mt-4 rounded-xl bg-indigo-600 px-5 py-2 text-white"
        >
          Retry
        </button>
      </div>
    )
  }

  const summary = data.summary

  const money = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(value || 0))

  const monthlyData = (data.monthly_spending || []).map(
    (item) => ({
      month: item.month,
      expenses: Number(item.amount),
    })
  )

  const categoryData = (data.category_breakdown || []).map(
    (item) => ({
      name: item.name,
      value: Number(item.amount),
      color: item.color || '#6366f1',
    })
  )

  const groupData = (data.group_breakdown || []).map(
    (item) => ({
      id: item.id,
      name: item.name,
      amount: Number(item.amount),
    })
  )

  const totalSpending = Number(
    summary.total_group_expenses || 0
  )

  const maxGroupSpending = Math.max(
    1,
    ...groupData.map((group) => group.amount)
  )

  const highestCategory = summary.highest_category
  const highestGroup = summary.highest_group

  const formatMonth = (value) =>
    new Date(`${value}-01T00:00:00`).toLocaleDateString(
      'en-IN',
      { month: 'long', year: 'numeric' }
    )

  const reportPeriod =
    `${formatMonth(data.period.from)} - ${formatMonth(data.period.to)}`

  const downloadCSV = () => {
    const rows = [
      ['SplitMate AI - Financial Report'],
      ['Monthly Report Period', reportPeriod],
      [],
      ['Summary (All Time)', 'Amount / Count'],
      ['Total Group Spending', totalSpending],
      ['Total Transactions', summary.total_transactions],
      ['Six-Month Average', summary.average_monthly_spending],
      ['Personal Spending', summary.personal_spending],
      ['You Owe', summary.you_owe],
      ['You Are Owed', summary.you_are_owed],
      [],
      ['Monthly Spending', 'Amount (INR)'],
      ...monthlyData.map(item => [
        item.month,
        item.expenses
      ]),
      [],
      ['Category Breakdown (All Time)', 'Amount (INR)'],
      ...categoryData.map(item => [
        item.name,
        item.value
      ]),
      [],
      ['Group Spending (All Time)', 'Amount (INR)', 'Group ID'],
      ...groupData.map(item => [
        item.name,
        item.amount,
        item.id
      ]),
    ]

    const escapeCell = (value) => {
      let text = String(value ?? '')

      if (
        typeof value === 'string' &&
        /^[\s]*[=+\-@]/.test(text)
      ) {
        text = "'" + text
      }

      return '"' + text.replace(/"/g, '""') + '"'
    }

    const csv = rows
      .map(row => row.map(escapeCell).join(','))
      .join('\r\n')

    const blob = new Blob(
      ['\uFEFF', csv],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `SplitMate-Report-${new Date()
      .toISOString().slice(0, 10)}.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div className="space-y-6">

      {/* Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Reports & Analytics
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Live financial analytics across your groups. Summary totals are all-time.
          </p>
        </div>

        <button
          onClick={downloadCSV}
          className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
        >
          <ArrowDownToLine size={18} />
          Export CSV
        </button>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <ArrowDownToLine size={18} />
          Print Report
        </button>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Wallet size={22} className="text-indigo-600" />
          <p className="mt-3 text-sm text-slate-500">Total Group Spending</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {money(totalSpending)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Across all categories</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Receipt size={22} className="text-emerald-600" />
          <p className="mt-3 text-sm text-slate-500">Total Transactions</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">{summary.total_transactions}</h3>
          <p className="mt-1 text-xs text-slate-500">Recorded expenses</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <ChartColumnIncreasing size={22} className="text-orange-600" />
          <p className="mt-3 text-sm text-slate-500">Average Monthly Spend</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {money(summary.average_monthly_spending)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Average across the last six months</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <TrendingUp size={22} className="text-violet-600" />
          <p className="mt-3 text-sm text-slate-500">Highest Category</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">{highestCategory?.name || 'No expenses'}</h3>
          <p className="mt-1 text-xs text-slate-500">{money(highestCategory?.amount)} spending</p>
        </div>
      </section>

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Personal Spending', value: summary.personal_spending },
          { label: 'You Owe', value: summary.you_owe },
          { label: 'You Are Owed', value: summary.you_are_owed },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {money(item.value)}
            </h3>
          </div>
        ))}
      </section>

      <button
        onClick={loadReports}
        className="rounded-xl border border-indigo-200 bg-white px-5 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
      >
        Refresh Reports
      </button>

      {/* Monthly Spending Chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <ChartColumnIncreasing size={21} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Monthly Spending Trend</h3>
            <p className="mt-1 text-sm text-slate-500">
              Compare your expenses over the last six months.
            </p>
          </div>
        </div>

        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `₹${value / 1000}k`}
              />
              <Tooltip
                formatter={(value) => [
                  `₹${Number(value).toLocaleString('en-IN')}`,
                  'Expenses',
                ]}
              />
              <Bar
                dataKey="expenses"
                fill="#6366f1"
                radius={[7, 7, 0, 0]}
                maxBarSize={45}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Category and Group Charts */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Category Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <PieChart size={21} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Category Breakdown</h3>
              <p className="mt-1 text-sm text-slate-500">
                Spending by expense category.
              </p>
            </div>
          </div>

          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {categoryData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [
                    `₹${Number(value).toLocaleString('en-IN')}`,
                    'Spending',
                  ]}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 space-y-3">
            {categoryData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-slate-600">{item.name}</span>
                </div>
                <span className="text-sm font-semibold text-slate-900">
                  ₹{item.value.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Group Spending */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Wallet size={21} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Group Spending</h3>
              <p className="mt-1 text-sm text-slate-500">
                Compare spending across your groups.
              </p>
            </div>
          </div>

          <div className="mt-7 space-y-6">
            {groupData.map((group) => (
              <div key={group.id}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-700">
                    {group.name}
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    ₹{group.amount.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{
                      width: `${(group.amount / maxGroupSpending) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-indigo-50 p-4">
            <p className="text-sm font-semibold text-indigo-900">
              Highest spending group
            </p>
            <p className="mt-1 text-sm text-indigo-700">
              {highestGroup ? `${highestGroup.name} - ${money(highestGroup.amount)}` : "No expenses recorded"}
            </p>
          </div>
        </div>
      </section>

      {/* Report Information */}
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <CalendarDays size={21} className="text-indigo-600" />
        <div>
          <h4 className="text-sm font-semibold text-slate-900">
            Report Period
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            {reportPeriod} | Live monthly data
          </p>
        </div>
      </section>

    </div>
  )
}

export default Reports


