import GroupDetails from '../components/common/GroupDetails'
import {
  Users,
  Plus,
  Search,
  ShieldCheck,
  RefreshCw,
  Database,
} from 'lucide-react'

import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { groupService } from '../services/groupService'

function Groups() {
  const { token } = useAuth()

  const [groups, setGroups] = useState([])
  const [search, setSearch] = useState('')
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    groupService.getGroups(token)
      .then(response => {
        if (active) setGroups(response.groups || [])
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
  }, [token])

  async function loadGroups() {
    setLoading(true)
    setError('')

    try {
      const response = await groupService.getGroups(token)
      setGroups(response.groups || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateGroup(event) {
    event.preventDefault()

    if (!groupName.trim() || creating) return

    setCreating(true)
    setError('')
    setSuccess('')

    try {
      await groupService.createGroup(
        token,
        groupName.trim(),
        description.trim()
      )

      setGroupName('')
      setDescription('')
      setShowForm(false)
      setSuccess('Group created successfully.')

      await loadGroups()
    } catch (err) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">

      {selectedGroup && (
        <GroupDetails
          key={selectedGroup.id}
          group={selectedGroup}
          onClose={() => setSelectedGroup(null)}
        />
      )}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            My Groups
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Organize and manage expenses with your people.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Group
        </button>
      </section>

      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
        <Database size={17} />
        Groups are connected to the live database.
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreateGroup}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h3 className="font-bold text-slate-900">
            Create a new group
          </h3>

          <div>
            <label htmlFor="groupName" className="mb-1 block text-sm font-medium text-slate-700">
              Group Name
            </label>

            <input
              id="groupName"
              value={groupName}
              onChange={event => setGroupName(event.target.value)}
              placeholder="Example: Friends Trip"
              maxLength={100}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>

            <input
              id="description"
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder="What is this group for?"
              maxLength={500}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Create'}
            </button>

            <button
              type="button"
              disabled={creating}
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Users className="text-indigo-600" size={22} />
          <p className="mt-3 text-sm text-slate-500">
            Total Groups
          </p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? '-' : groups.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <ShieldCheck className="text-emerald-600" size={22} />
          <p className="mt-3 text-sm text-slate-500">
            Admin Groups
          </p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? '-' : groups.filter(g => g.role === 'admin').length}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Users className="text-violet-600" size={22} />
          <p className="mt-3 text-sm text-slate-500">
            Member Groups
          </p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            {loading ? '-' : groups.filter(g => g.role === 'member').length}
          </h3>
        </div>

      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-900">
              Your Groups
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              View your registered expense groups.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
              <Search size={17} className="text-slate-400" />
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search groups..."
                aria-label="Search groups"
                className="w-40 text-sm outline-none"
              />
            </div>

            <button
              onClick={loadGroups}
              disabled={loading || creating}
              className="rounded-xl border border-slate-200 p-2.5 text-indigo-600 disabled:opacity-50"
              aria-label="Refresh groups"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading your groups...
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">

            {filteredGroups.map(group => (
              <div
                key={group.id}
                className="rounded-xl border border-slate-200 p-5 transition hover:border-indigo-200 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">

                  <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
                    <Users size={22} />
                  </div>

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
                    {group.role}
                  </span>

                </div>

                <h4 className="mt-4 text-lg font-bold text-slate-900">
                  {group.name}
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  {group.description || 'No description'}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedGroup(group)}
                  className="mt-4 w-full rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  View Group
                </button>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">
                    Created on
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {new Date(group.created_at).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>
            ))}

          </div>
        )}

        {!loading && !error && filteredGroups.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">
            {search ? 'No matching groups found.' : 'Create your first group to get started.'}
          </p>
        )}

      </section>
    </div>
  )
}

export default Groups

