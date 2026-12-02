import { useAuth } from '../hooks/useAuth'
import { useState, useEffect } from 'react'
import { Plus, Search, Receipt, CalendarDays, Wallet, X, RefreshCw } from 'lucide-react'
import { groupService } from '../services/groupService'
import { expenseService } from '../services/expenseService'

const emptyForm = () => ({
  title: '',
  description: '',
  amount: '',
  group_id: '',
  paid_by: '',
  category_id: '',
  expense_date: new Date().toLocaleDateString('en-CA'),
})

const formatAmount = amount =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number(amount))

function Expenses() {
  const { token } = useAuth()

  const [expenses, setExpenses] = useState([])
  const [groups, setGroups] = useState([])
  const [categories, setCategories] = useState([])
  const [memberMap, setMemberMap] = useState({})
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedSplits, setSelectedSplits] = useState(null)

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const [g, c, e] = await Promise.all([
        groupService.getGroups(token),
        expenseService.getCategories(token),
        expenseService.getExpenses(token),
      ])

      const liveGroups = g.groups || []

      const memberResults = await Promise.all(
        liveGroups.map(async group => {
          const result = await groupService.getMembers(token, group.id)
          return [group.id, result.members || []]
        })
      )

      setGroups(liveGroups)
      setCategories(c.categories || [])
      setExpenses(e.expenses || [])
      setMemberMap(Object.fromEntries(memberResults))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) loadData()
  }, [token])

  const members = memberMap[form.group_id] || []

  function memberName(groupId, userId) {
    const member = (memberMap[groupId] || []).find(
      item => item.user_id === userId
    )

    return member?.profiles?.full_name || 'Unknown member'
  }

  function groupName(id) {
    const group = groups.find(item => item.id === id)
    return group?.name || 'Unknown group'
  }

  function categoryName(id) {
    return categories.find(item => item.id === id)?.name || 'Unknown'
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm(current => ({
      ...current,
      [name]: value,
      ...(name === 'group_id' ? { paid_by: '' } : {}),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving || !form.title.trim()) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await expenseService.createExpense(token, {
        ...form,
        title: form.title.trim(),
        amount: form.amount,
      })

      setSuccess('Expense saved and split successfully.')
      setForm(emptyForm())
      setShowForm(false)

      await loadData()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function viewSplits(expense) {
    setError('')

    try {
      const result = await expenseService.getSplits(token, expense.id)
      setSelectedSplits({
        expense,
        splits: result.splits || [],
      })
    } catch (err) {
      setError(err.message)
    }
  }

  const total = expenses.reduce(
    (sum, item) => sum + Number(item.amount), 0
  )

  const filteredExpenses = expenses.filter(item =>
    [
      item.title,
      groupName(item.group_id),
      memberName(item.group_id, item.paid_by),
      categoryName(item.category_id),
    ].join(' ').toLowerCase().includes(search.toLowerCase())
  )

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500'

  return (
    <div className="space-y-6">

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            All Expenses
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track and manage your shared expenses.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadData}
            disabled={loading || saving}
            className="rounded-xl border border-slate-200 bg-white p-3"
          >
            <RefreshCw size={18} />
          </button>

          <button
            onClick={() => setShowForm(!showForm)}
            disabled={saving || loading}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? 'Close Form' : 'Add Expense'}
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Total Expenses',
            value: formatAmount(total),
            icon: Wallet,
          },
          {
            label: 'Number of Expenses',
            value: expenses.length,
            icon: Receipt,
          },
          {
            label: 'Average Expense',
            value: formatAmount(expenses.length ? total / expenses.length : 0),
            icon: CalendarDays,
          },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Icon size={18} /> {label}
            </div>
            <h3 className="mt-3 text-2xl font-bold text-slate-900">
              {loading ? '...' : value}
            </h3>
          </div>
        ))}
      </section>

      {showForm && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="mb-5 text-lg font-bold">
            Add New Expense
          </h3>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

            <label className="text-sm font-medium">
              Expense Name
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                maxLength={150}
                className={inputClass}
                placeholder="e.g. Dinner"
              />
            </label>

            <label className="text-sm font-medium">
              Amount (INR)
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                min="0.01"
                max="9999999999.99"
                step="0.01"
                required
                className={inputClass}
              />
            </label>

            <label className="text-sm font-medium">
              Group
              <select
                name="group_id"
                value={form.group_id}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select group</option>
                {groups.map(group => (
                  <option key={group.id} value={group.id}>
                    {group.name} ({(memberMap[group.id] || []).length} members)
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Paid By
              <select
                name="paid_by"
                value={form.paid_by}
                onChange={handleChange}
                required
                disabled={!form.group_id}
                className={inputClass}
              >
                <option value="">Select payer</option>
                {members.map(member => (
                  <option key={member.user_id} value={member.user_id}>
                    {member.profiles?.full_name || member.user_id}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Category
              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Date
              <input
                type="date"
                name="expense_date"
                value={form.expense_date}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </label>

            <label className="text-sm font-medium sm:col-span-2 lg:col-span-3">
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                maxLength={500}
                className={inputClass}
                placeholder="Optional description"
              />
            </label>

            {members.length > 0 && (
              <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700 sm:col-span-2 lg:col-span-3">
                Equal split among {members.length} members.
                Estimated share: {formatAmount(Number(form.amount || 0) / members.length)} per member.
              </div>
            )}

            <div className="sm:col-span-2 lg:col-span-3">
              <button
                type="submit"
                disabled={saving || loading || !members.length}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Expense'}
              </button>
            </div>

          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <h3 className="font-bold">Expense History</h3>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search expenses..."
              className="w-48 py-2.5 text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                {['Expense', 'Group', 'Paid By', 'Category', 'Date', 'Amount', 'Action'].map(label => (
                  <th key={label} className="px-5 py-4">{label}</th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.map(item => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-semibold">{item.title}</td>
                  <td className="px-5 py-4">{groupName(item.group_id)}</td>
                  <td className="px-5 py-4">{memberName(item.group_id, item.paid_by)}</td>
                  <td className="px-5 py-4">{categoryName(item.category_id)}</td>
                  <td className="px-5 py-4">{item.expense_date}</td>
                  <td className="px-5 py-4 font-semibold">{formatAmount(item.amount)}</td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => viewSplits(item)}
                      className="font-semibold text-indigo-600"
                    >
                      View Splits
                    </button>
                  </td>
                </tr>
              ))}

              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-10 text-center text-slate-500">
                    {loading ? 'Loading expenses...' : 'No expenses found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedSplits && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold">
              Expense Splits: {selectedSplits.expense.title}
            </h3>
            <button onClick={() => setSelectedSplits(null)}>
              <X size={20} />
            </button>
          </div>

          {selectedSplits.splits.map(split => (
            <div key={split.id} className="flex justify-between border-b border-slate-100 py-3">
              <span>
                {memberName(selectedSplits.expense.group_id, split.user_id)}
              </span>
              <span className="font-semibold">
                {formatAmount(split.amount)}
              </span>
            </div>
          ))}
        </section>
      )}

    </div>
  )
}

export default Expenses
