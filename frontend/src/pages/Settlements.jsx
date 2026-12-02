
import { useState } from 'react'
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle,
  Clock,
  IndianRupee,
  Search,
  Plus,
  X,
} from 'lucide-react'

const initialBalances = [
  {
    id: 1,
    name: 'Rahul',
    group: 'College Friends',
    amount: 1200,
    type: 'owe',
  },
  {
    id: 2,
    name: 'Arjun',
    group: 'Roommates',
    amount: 850,
    type: 'receive',
  },
  {
    id: 3,
    name: 'Priya',
    group: 'Weekend Trip',
    amount: 600,
    type: 'receive',
  },
  {
    id: 4,
    name: 'Kiran',
    group: 'College Friends',
    amount: 450,
    type: 'owe',
  },
]

const initialHistory = [
  {
    id: 1,
    from: 'Rahul',
    to: 'Chetan',
    group: 'College Friends',
    amount: 500,
    date: '30 Nov 2026',
    status: 'Completed',
  },
  {
    id: 2,
    from: 'Chetan',
    to: 'Arjun',
    group: 'Roommates',
    amount: 700,
    date: '28 Nov 2026',
    status: 'Completed',
  },
]

function Settlements() {
  const [balances, setBalances] = useState(initialBalances)
  const [history, setHistory] = useState(initialHistory)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [person, setPerson] = useState('')
  const [amount, setAmount] = useState('')
  const [group, setGroup] = useState('College Friends')
  const [type, setType] = useState('owe')

  const totalOwe = balances
    .filter((item) => item.type === 'owe')
    .reduce((sum, item) => sum + item.amount, 0)

  const totalReceive = balances
    .filter((item) => item.type === 'receive')
    .reduce((sum, item) => sum + item.amount, 0)

  const filteredBalances = balances.filter((item) =>
    `${item.name} ${item.group}`.toLowerCase().includes(search.toLowerCase())
  )

  function handleAddBalance(event) {
    event.preventDefault()

    if (!person.trim() || !amount || Number(amount) <= 0) return

    const newBalance = {
      id: Date.now(),
      name: person.trim(),
      group,
      amount: Number(amount),
      type,
    }

    setBalances((current) => [...current, newBalance])
    setPerson('')
    setAmount('')
    setShowForm(false)
  }

  function handleSettle(balance) {
    const confirmed = window.confirm(
      `Mark ₹${balance.amount} for ${balance.name} as settled?`
    )

    if (!confirmed) return

    const newRecord = {
      id: Date.now(),
      from: balance.type === 'owe' ? 'Chetan' : balance.name,
      to: balance.type === 'owe' ? balance.name : 'Chetan',
      group: balance.group,
      amount: balance.amount,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'Completed',
    }

    setHistory((current) => [newRecord, ...current])
    setBalances((current) =>
      current.filter((item) => item.id !== balance.id)
    )
  }

  return (
    <div className="space-y-6">

      {/* Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Settlements
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track pending payments and manage completed settlements.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Balance
        </button>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <ArrowUpRight className="text-orange-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">You Owe</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            ₹{totalOwe.toLocaleString('en-IN')}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Payments you need to make
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <ArrowDownLeft className="text-emerald-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">You Are Owed</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            ₹{totalReceive.toLocaleString('en-IN')}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Payments others need to make
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Wallet className="text-indigo-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">Net Balance</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            ₹{Math.abs(totalReceive - totalOwe).toLocaleString('en-IN')}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {totalReceive >= totalOwe ? 'You are in credit' : 'You are in debt'}
          </p>
        </div>
      </section>

      {/* Add Balance Form */}
      {showForm && (
        <form
          onSubmit={handleAddBalance}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900">
              Add a pending balance
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Close form"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={19} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Person Name
              </label>
              <input
                value={person}
                onChange={(event) => setPerson(event.target.value)}
                placeholder="Enter person's name"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Amount (₹)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="Enter amount"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Group
              </label>
              <select
                value={group}
                onChange={(event) => setGroup(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option>College Friends</option>
                <option>Roommates</option>
                <option>Weekend Trip</option>
                <option>Project Team</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Balance Type
              </label>
              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="owe">I owe this person</option>
                <option value="receive">This person owes me</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save Balance
          </button>
        </form>
      )}

      {/* Pending Balances */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Pending Balances
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              People and amounts waiting for settlement.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
            <Search size={17} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search people..."
              className="w-36 text-sm outline-none"
            />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {filteredBalances.map((balance) => (
            <div
              key={balance.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 p-4"
            >
              <div className="flex items-center gap-3">
                <div className={`rounded-xl p-3 ${
                  balance.type === 'owe'
                    ? 'bg-orange-50 text-orange-600'
                    : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {balance.type === 'owe'
                    ? <ArrowUpRight size={20} />
                    : <ArrowDownLeft size={20} />}
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900">
                    {balance.name}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {balance.group}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-slate-900">
                    ₹{balance.amount.toLocaleString('en-IN')}
                  </p>
                  <p className={`mt-1 text-xs ${
                    balance.type === 'owe'
                      ? 'text-orange-600'
                      : 'text-emerald-600'
                  }`}>
                    {balance.type === 'owe' ? 'You owe' : 'Owes you'}
                  </p>
                </div>

                <button
                  onClick={() => handleSettle(balance)}
                  className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                >
                  Settle
                </button>
              </div>
            </div>
          ))}

          {filteredBalances.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No pending balances found.
            </p>
          )}
        </div>
      </section>

      {/* Settlement History */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <CheckCircle size={21} className="text-emerald-600" />
          <h3 className="text-lg font-bold text-slate-900">
            Settlement History
          </h3>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-3 font-medium">From</th>
                <th className="pb-3 font-medium">To</th>
                <th className="pb-3 font-medium">Group</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {history.map((item) => (
                <tr key={item.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-4 text-slate-700">{item.from}</td>
                  <td className="py-4 text-slate-700">{item.to}</td>
                  <td className="py-4 text-slate-500">{item.group}</td>
                  <td className="py-4 text-slate-500">{item.date}</td>
                  <td className="py-4 font-semibold text-slate-900">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {history.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No settlements recorded yet.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}

export default Settlements
