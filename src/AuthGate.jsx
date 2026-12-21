import React, { useEffect, useState } from 'react'
import './auth-gate.css'

export default function AuthGate({ brand, children }) {
  const [state, setState] = useState('loading')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let active = true
    fetch('/api/session', { credentials: 'same-origin' })
      .then(async response => {
        const data = await response.json()
        if (active) { setState(data.signedIn ? 'signedIn' : 'signedOut'); if (!response.ok) setError(data.error || 'Sign-in unavailable.') }
      })
      .catch(() => { if (active) { setState('signedOut'); setError('Sign-in unavailable. Please try again.') } })
    return () => { active = false }
  }, [])
  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/session', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account: form.get('account'), password: form.get('password') }),
      })
      const data = await response.json()
      if (!response.ok) setError(data.error || 'Sign-in failed.')
      else setState('signedIn')
    } catch { setError('Sign-in unavailable. Please try again.') }
    finally { setBusy(false) }
  }
  async function logout() {
    setBusy(true)
    try {
      const response = await fetch('/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'logout' }) })
      if (!response.ok) throw new Error()
      setState('signedOut'); setError('')
    } catch { window.alert('Sign-out failed. Please try again.') }
    finally { setBusy(false) }
  }
  if (state === 'loading') return <div className="auth-screen" role="status">Loading…</div>
  if (state === 'signedIn') return <>{children}<button className="auth-logout" disabled={busy} onClick={logout}>Sign out</button></>
  return <main className="auth-screen">
    <form className="auth-form" onSubmit={submit}>
      <p className="auth-brand">{brand}</p>
      <h1>Sign in</h1>
      <p>Enter your account details to continue.</p>
      <label htmlFor="auth-account">Account</label>
      <input id="auth-account" name="account" autoComplete="username" required />
      <label htmlFor="auth-password">Password</label>
      <input id="auth-password" name="password" type="password" autoComplete="current-password" required />
      {error && <p role="alert" className="auth-error">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  </main>
}
