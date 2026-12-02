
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

const monthlyData = [
  { month: 'Jul', expenses: 4200 },
  { month: 'Aug', expenses: 5800 },
  { month: 'Sep', expenses: 4900 },
  { month: 'Oct', expenses: 7200 },
  { month: 'Nov', expenses: 6100 },
  { month: 'Dec', expenses: 8300 },
]

const categoryData = [
  { name: 'Food', value: 8500, color: '#6366f1' },
  { name: 'Travel', value: 5200, color: '#14b8a6' },
  { name: 'Shopping', value: 4300, color: '#f59e0b' },
  { name: 'Entertainment', value: 2800, color: '#ec4899' },
  { name: 'Others', value: 3700, color: '#8b5cf6' },
]

const groupData = [
  { name: 'College Friends', amount: 8500 },
  { name: 'Roommates', amount: 12000 },
  { name: 'Weekend Trip', amount: 3000 },
  { name: 'Project Team', amount: 1000 },
]

const totalSpending = categoryData.reduce(
  (total, item) => total + item.value,
  0
)

function Reports() {
  return (
    <div className="space-y-6">

      {/* Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Reports & Analytics
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Understand your spending patterns and group expenses.
          </p>
        </div>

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
          <p className="mt-3 text-sm text-slate-500">Total Spending</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            ₹{totalSpending.toLocaleString('en-IN')}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Across all categories</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Receipt size={22} className="text-emerald-600" />
          <p className="mt-3 text-sm text-slate-500">Total Transactions</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">44</h3>
          <p className="mt-1 text-xs text-slate-500">Recorded expenses</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <ChartColumnIncreasing size={22} className="text-orange-600" />
          <p className="mt-3 text-sm text-slate-500">Average Monthly Spend</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            ₹6,083
          </h3>
          <p className="mt-1 text-xs text-slate-500">Based on sample data</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <TrendingUp size={22} className="text-violet-600" />
          <p className="mt-3 text-sm text-slate-500">Highest Category</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">Food</h3>
          <p className="mt-1 text-xs text-slate-500">₹8,500 spending</p>
        </div>
      </section>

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
              <div key={group.name}>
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
                      width: `${(group.amount / 12000) * 100}%`,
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
              Roommates – ₹12,000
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
            July 2026 – December 2026 · Sample report data
          </p>
        </div>
      </section>

    </div>
  )
}

export default Reports
