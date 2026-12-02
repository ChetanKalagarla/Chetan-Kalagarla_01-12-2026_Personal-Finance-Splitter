import { useEffect, useState } from 'react'
import { Users, UserPlus, X, Shield } from 'lucide-react'
import { groupService } from '../../services/groupService'
import { useAuth } from '../../hooks/useAuth'

export default function GroupDetails({ group, onClose }) {
  const { token } = useAuth()

  const [members, setMembers] = useState([])
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const isAdmin = group.role === 'admin'

  useEffect(() => {
    let active = true

    groupService.getMembers(token, group.id)
      .then(response => {
        if (active) setMembers(response.members || [])
      })
      .catch(err => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token, group.id])

  async function handleAddMember(event) {
    event.preventDefault()

    if (!isAdmin || !email.trim() || adding) return

    setAdding(true)
    setError('')
    setSuccess('')

    try {
      await groupService.addMember(
        token,
        group.id,
        email.trim()
      )

      setEmail('')
      setSuccess('Member added successfully.')

      const response = await groupService.getMembers(
        token,
        group.id
      )

      setMembers(response.members || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setAdding(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
            <Users size={24} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {group.name}
            </h2>
            <p className="text-sm text-slate-500">
              {group.description || 'No description'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close group details"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={22} />
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {isAdmin && (
        <form
          onSubmit={handleAddMember}
          className="mt-6 rounded-xl border border-slate-200 p-4"
        >
          <h3 className="font-semibold text-slate-900">
            Add Group Member
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Enter a registered user's email address.
          </p>

          <div className="mt-3 flex flex-wrap gap-3">
            <input
              type="email"
              aria-label="Member email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="Member email address"
              required
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <button
              type="submit"
              disabled={adding}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <UserPlus size={18} />
              {adding ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6">
        <h3 className="font-bold text-slate-900">
          Group Members {loading ? '' : `(${members.length})`}
        </h3>

        {loading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Loading members...
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {members.map(member => {
              const name = member.profiles?.full_name || 'Group Member'

              return (
                <div
                  key={member.user_id}
                  className="flex items-center justify-between gap-3 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-700">
                      {name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900">
                        {name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Joined {new Date(member.joined_at).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
                    {member.role === 'admin' && <Shield size={13} />}
                    {member.role}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
