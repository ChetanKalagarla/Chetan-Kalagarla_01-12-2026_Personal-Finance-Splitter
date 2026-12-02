
import { useState } from 'react'
import {
  User,
  Bell,
  ShieldCheck,
  Palette,
  Globe,
  Save,
  Camera,
  Mail,
  Smartphone,
  Lock,
  Eye,
} from 'lucide-react'

function Settings() {
  const [profile, setProfile] = useState({
    name: 'Chetan Kalagarla',
    email: 'chetan@example.com',
    phone: '',
  })

  const [notifications, setNotifications] = useState({
    expense: true,
    settlement: true,
    group: true,
    updates: false,
  })

  const [appearance, setAppearance] = useState('Light')
  const [message, setMessage] = useState('')

  function updateProfile(event) {
    const { name, value } = event.target
    setProfile((current) => ({ ...current, [name]: value }))
  }

  function toggleNotification(name) {
    setNotifications((current) => ({
      ...current,
      [name]: !current[name],
    }))
  }

  function handleSave(event) {
    event.preventDefault()
    setMessage('Settings saved in this session.')
    setTimeout(() => setMessage(''), 3000)
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900">
          Account Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your profile, preferences and account settings.
        </p>
      </section>

      <form onSubmit={handleSave} className="space-y-6">

        {/* Profile */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
              <User size={21} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Profile Information</h3>
              <p className="mt-1 text-sm text-slate-500">
                Update your personal information.
              </p>
            </div>
          </div>

          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-2xl font-bold text-white">
              C
            </div>
            <div>
              <p className="font-semibold text-slate-800">{profile.name}</p>
              <p className="text-sm text-slate-500">Personal Account</p>
              <button
                type="button"
                className="mt-2 flex items-center gap-1 text-sm font-semibold text-indigo-600"
              >
                <Camera size={15} /> Change photo
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Full Name
              </span>
              <input
                name="name"
                value={profile.name}
                onChange={updateProfile}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Email Address
              </span>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4">
                <Mail size={17} className="text-slate-400" />
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={updateProfile}
                  className="w-full py-3 text-sm outline-none"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Phone Number
              </span>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4">
                <Smartphone size={17} className="text-slate-400" />
                <input
                  name="phone"
                  value={profile.phone}
                  onChange={updateProfile}
                  placeholder="Enter phone number"
                  className="w-full py-3 text-sm outline-none"
                />
              </div>
            </label>
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
              <Bell size={21} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">
                Notification Preferences
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Choose which updates you want to receive.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {[
              {
                key: 'expense',
                title: 'Expense Notifications',
                description: 'Get updates when expenses are added.',
              },
              {
                key: 'settlement',
                title: 'Settlement Notifications',
                description: 'Get notified about payment settlements.',
              },
              {
                key: 'group',
                title: 'Group Activity',
                description: 'Receive updates about your groups.',
              },
              {
                key: 'updates',
                title: 'Product Updates',
                description: 'Receive news about new features.',
              },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4"
              >
                <div>
                  <h4 className="text-sm font-semibold text-slate-800">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.description}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={notifications[item.key]}
                  onClick={() => toggleNotification(item.key)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    notifications[item.key]
                      ? 'bg-indigo-600'
                      : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                      notifications[item.key]
                        ? 'left-6'
                        : 'left-1'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Appearance */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <Palette size={21} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Appearance</h3>
              <p className="mt-1 text-sm text-slate-500">
                Choose your preferred display theme.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {['Light', 'Dark', 'System'].map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => setAppearance(theme)}
                className={`rounded-xl border px-5 py-3 text-sm font-medium transition ${
                  appearance === theme
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {theme}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Theme selection is a demonstration; visual theme switching will be added later.
          </p>
        </section>

        {/* Security */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Security & Privacy</h3>
              <p className="mt-1 text-sm text-slate-500">
                Account security options.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Lock size={19} className="text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Password & Authentication
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Password management will be available after authentication setup.
                  </p>
                </div>
              </div>
              <span className="text-xs text-slate-400">Coming soon</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Eye size={19} className="text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Data Privacy
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Your financial information should remain private.
                  </p>
                </div>
              </div>
              <span className="text-xs text-slate-400">Protected setup pending</span>
            </div>

            <div className="flex items-center gap-3">
              <Globe size={19} className="text-slate-500" />
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Region & Currency
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  India · Indian Rupee (INR ₹)
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Save */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-emerald-600">{message}</p>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Save size={17} />
            Save Settings
          </button>
        </div>

      </form>
    </div>
  )
}

export default Settings
