import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Wallet, User, Mail, Lock, ArrowRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import './Auth.css'

export default function Register() {
  const { register, isAuthenticated } = useAuth()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await register(
        fullName.trim(),
        email.trim(),
        password
      )

      setSuccess(
        response.email_confirmation_required
          ? 'Registration accepted. Check your email for confirmation.'
          : 'Registration accepted. You can now try signing in.'
      )

      setPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <Wallet size={32} />
        </div>

        <h1>SplitMate AI</h1>
        <h2>Create your account</h2>

        <p className="auth-subtitle">
          Start managing your shared finances.
        </p>

        {error && (
          <div className="auth-error" role="alert">{error}</div>
        )}

        {success && (
          <div className="auth-success" role="status">
            {success}
            {' '}
            <Link to="/login">Sign in</Link>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="fullName">Full name</label>
          <div className="auth-input">
            <User size={19} />
            <input
              id="fullName"
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <label htmlFor="email">Email address</label>
          <div className="auth-input">
            <Mail size={19} />
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="password">Password</label>
          <div className="auth-input">
            <Lock size={19} />
            <input
              id="password"
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          <label htmlFor="confirmPassword">Confirm password</label>
          <div className="auth-input">
            <Lock size={19} />
            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <button
            className="auth-submit"
            type="submit"
            disabled={loading || Boolean(success)}
          >
            {loading ? 'Creating account...' : 'Create account'}
            <ArrowRight size={19} />
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </p>
      </div>

      <p className="auth-footer">
        SplitMate AI - Smart expense management
      </p>
    </div>
  )
}
