import { useState, useEffect, useCallback } from 'react'
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle,
  Clock,
  Search,
  RefreshCw,
  X,
} from 'lucide-react'

import { useAuth } from '../hooks/useAuth'
import { groupService } from '../services/groupService'
import { settlementService } from '../services/settlementService'

const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(Number(value || 0))

const paise = (value) => Math.round(Number(value) * 100)

function Settlements() {
  const { user, token } = useAuth()

  const [groups, setGroups] = useState([])
  const [balances, setBalances] = useState([])
  const [history, setHistory] = useState([])
  const [members, setMembers] = useState({})
  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('all')

  const [selectedDebt, setSelectedDebt] = useState(null)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadData = useCallback(async () => {
    if (!token || !user?.id) return

    setLoading(true)
    setError('')

    try {
      const [groupResponse, historyResponse] =
        await Promise.all([
          groupService.getGroups(token),
          settlementService.getSettlements(token),
        ])

      const groupList = groupResponse.groups || []
      const settlementList = historyResponse.settlements || []

      const groupDetails = await Promise.all(
        groupList.map(async (group) => {
          const [memberResponse, debtResponse] =
            await Promise.all([
              groupService.getMembers(token, group.id),
              settlementService.getDebts(token, group.id),
            ])

          return {
            group,
            members: memberResponse.members || [],
            debts: debtResponse.debts || [],
          }
        })
      )

      const memberMap = {}
      const balanceList = []

      groupDetails.forEach(({ group, members, debts }) => {
        members.forEach((member) => {
          memberMap[member.user_id] =
            member.profiles?.full_name || 'Group member'
        })

        debts.forEach((debt) => {
          const isSender = debt.from_user === user.id
          const isReceiver = debt.to_user === user.id

          if (!isSender && !isReceiver) return

          const pendingPaise = settlementList
            .filter((item) =>
              item.group_id === group.id &&
              item.from_user === debt.from_user &&
              item.to_user === debt.to_user &&
              item.status === 'pending'
            )
            .reduce((sum, item) => sum + paise(item.amount), 0)

          const availablePaise = Math.max(
            0,
            paise(debt.amount) - pendingPaise
          )

          balanceList.push({
            id: `${group.id}-${debt.from_user}-${debt.to_user}`,
            groupId: group.id,
            group: group.name,
            fromUser: debt.from_user,
            toUser: debt.to_user,
            personId: isSender ? debt.to_user : debt.from_user,
            amount: Number(debt.amount),
            available: availablePaise / 100,
            pending: pendingPaise / 100,
            type: isSender ? 'owe' : 'receive',
          })
        })
      })

      setGroups(groupList)
      setMembers(memberMap)
      setBalances(balanceList)
      setHistory(settlementList)
      return true
    } catch (err) {
      setError(err.message || 'Unable to load settlements.')
      return false
    } finally {
      setLoading(false)
    }
  }, [token, user?.id])

  useEffect(() => {
    loadData()
  }, [loadData])

  const nameOf = (id) =>
    id === user?.id ? 'You' : members[id] || 'Group member'

  const groupName = (id) =>
    groups.find((group) => group.id === id)?.name || 'Group'

  const totalOwe = balances
    .filter((item) => item.type === 'owe')
    .reduce((sum, item) => sum + paise(item.amount), 0) / 100

  const totalReceive = balances
    .filter((item) => item.type === 'receive')
    .reduce((sum, item) => sum + paise(item.amount), 0) / 100

  const netBalance =
    (paise(totalReceive) - paise(totalOwe)) / 100

  const pendingCount = history.filter(
    (item) => item.status === 'pending' &&
      (item.from_user === user?.id || item.to_user === user?.id)
  ).length

  const filteredBalances = balances.filter((item) =>
    (groupFilter === 'all' || item.groupId === groupFilter) &&
    `${nameOf(item.personId)} ${item.group}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const filteredHistory = history.filter((item) =>
    groupFilter === 'all' || item.group_id === groupFilter
  )

  function openSettlement(debt) {
    if (debt.type !== 'owe' || debt.available <= 0) return

    setError('')
    setSuccess('')
    setSelectedDebt(debt)
    setAmount(debt.available.toFixed(2))
  }

  async function handleSettlement(event) {
    event.preventDefault()

    if (!selectedDebt || saving || loading || error) return

    const value = Number(amount)

    if (
      !/^\d+(\.\d{1,2})?$/.test(amount) ||
      !Number.isFinite(value) ||
      value <= 0 ||
      paise(value) > paise(selectedDebt.available)
    ) {
      setError('Enter a valid amount within the outstanding balance.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await settlementService.createSettlement(token, {
        group_id: selectedDebt.groupId,
        to_user: selectedDebt.toUser,
        amount: amount,
      })

      setSelectedDebt(null)
      setAmount('')
      setSuccess('Payment recorded. Waiting for receiver confirmation.')
      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to record settlement.')
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirm(item) {
    if (
      saving ||
      loading ||
      item.to_user !== user?.id ||
      item.status !== 'pending'
    ) return

    const confirmed = window.confirm(
      `Confirm that you actually received ${money(item.amount)} from ${nameOf(item.from_user)}?`
    )

    if (!confirmed) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await settlementService.confirmSettlement(token, item.id)
      setSuccess('Payment confirmed successfully.')
      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to confirm settlement.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-900">
              Settlements
            </h2>

            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Connected
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Track outstanding balances and confirm shared payments.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading || saving}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </section>

      {/* Notifications */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={() => {
              setSelectedDebt(null)
              loadData()
            }}
            className="ml-3 font-semibold underline"
          >
            Reload
          </button>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {loading && (
        <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700">
          Loading live settlement records...
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <ArrowUpRight className="text-orange-600" size={24} />
          <p className="mt-3 text-sm text-slate-500">You Owe</p>
          <h3 className="mt-1 text-2xl font-bold text-orange-600">
            {loading || error ? '--' : money(totalOwe)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Outstanding payments
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <ArrowDownLeft className="text-emerald-600" size={24} />
          <p className="mt-3 text-sm text-slate-500">You Are Owed</p>
          <h3 className="mt-1 text-2xl font-bold text-emerald-600">
            {loading || error ? '--' : money(totalReceive)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Outstanding receivables
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Wallet className="text-indigo-600" size={24} />
          <p className="mt-3 text-sm text-slate-500">Net Balance</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {loading || error ? '--' : money(netBalance)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {netBalance === 0
              ? 'Fully balanced'
              : netBalance > 0
                ? 'You are in credit'
                : 'You are in debt'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <Clock className="text-amber-600" size={24} />
          <p className="mt-3 text-sm text-slate-500">Pending Payments</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {loading || error ? '--' : pendingCount}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Awaiting confirmation
          </p>
        </div>

      </section>

      {/* Record Payment Form */}
      {selectedDebt && (
        <form
          onSubmit={handleSettlement}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">
              Record Payment
            </h3>

            <button
              type="button"
              disabled={saving}
              onClick={() => setSelectedDebt(null)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-900">
            <p>Pay to: <strong>{nameOf(selectedDebt.toUser)}</strong></p>
            <p className="mt-1">Group: {selectedDebt.group}</p>
            <p className="mt-1">
              Available amount: {money(selectedDebt.available)}
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Payment amount (INR)
            </label>

            <input
              type="number"
              min="0.01"
              max={selectedDebt.available}
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

          <p className="text-xs text-slate-500">
            Record only payments already made outside SplitMate AI.
            Your balance updates after the receiver confirms.
            No money is transferred through this application.
          </p>

          <button
            type="submit"
            disabled={saving || loading || Boolean(error)}
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Recording...' : 'Record Payment'}
          </button>
        </form>
      )}

      {/* Outstanding Balances */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Outstanding Balances
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Automatically calculated from your group expenses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <select
              value={groupFilter}
              onChange={(event) => setGroupFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="all">All Groups</option>

              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>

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
        </div>

        <div className="mt-5 space-y-3">

          {!loading && !error && filteredBalances.map((balance) => (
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
                    {nameOf(balance.personId)}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {balance.group}
                  </p>

                  {balance.pending > 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      {money(balance.pending)} awaiting confirmation
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-slate-900">
                    {money(balance.amount)}
                  </p>
                  <p className={`mt-1 text-xs ${
                    balance.type === 'owe'
                      ? 'text-orange-600'
                      : 'text-emerald-600'
                  }`}>
                    {balance.type === 'owe' ? 'You owe' : 'Owes you'}
                  </p>
                </div>

                {balance.type === 'owe' ? (
                  <button
                    disabled={saving || loading || balance.available <= 0}
                    onClick={() => openSettlement(balance)}
                    className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                  >
                    {balance.available > 0
                      ? 'Record Payment'
                      : 'Awaiting Confirmation'}
                  </button>
                ) : (
                  <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                    Awaiting Payment
                  </span>
                )}
              </div>

            </div>
          ))}

          {!loading && !error && filteredBalances.length === 0 && (
            <div className="py-10 text-center">
              <CheckCircle
                size={36}
                className="mx-auto text-emerald-500"
              />
              <p className="mt-3 font-semibold text-slate-700">
                No outstanding balances found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Your selected groups may already be settled.
              </p>
            </div>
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

          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-3 font-medium">From</th>
                <th className="pb-3 font-medium">To</th>
                <th className="pb-3 font-medium">Group</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Action</th>
              </tr>
            </thead>

            <tbody>

              {!loading && !error && filteredHistory.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-50 last:border-0"
                >
                  <td className="py-4 text-slate-700">
                    {nameOf(item.from_user)}
                  </td>

                  <td className="py-4 text-slate-700">
                    {nameOf(item.to_user)}
                  </td>

                  <td className="py-4 text-slate-500">
                    {groupName(item.group_id)}
                  </td>

                  <td className="py-4 text-slate-500">
                    {new Date(item.created_at).toLocaleDateString('en-IN')}
                  </td>

                  <td className="py-4 font-semibold text-slate-900">
                    {money(item.amount)}
                  </td>

                  <td className="py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                      item.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : item.status === 'pending'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}>
                      {item.status}
                    </span>
                  </td>

                  <td className="py-4">

                    {item.status === 'pending' &&
                     item.to_user === user?.id ? (
                      <button
                        disabled={saving || loading}
                        onClick={() => handleConfirm(item)}
                        className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Confirm Receipt
                      </button>
                    ) : item.status === 'pending' ? (
                      <span className="text-xs text-amber-600">
                        Awaiting Receiver
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        --
                      </span>
                    )}

                  </td>
                </tr>
              ))}

            </tbody>
          </table>

          {!loading && !error && filteredHistory.length === 0 && (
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
