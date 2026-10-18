import { useState } from 'react'
import { login } from '../api.js'

// Lets a player sign in, or play as a guest with a nickname.
export default function AuthPanel({ auth, setAuth, guestName, setGuestName }) {
  const [open, setOpen] = useState(false)
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')

  async function doLogin(e) {
    e.preventDefault()
    try {
      const data = await login(u, p)
      setAuth({ token: data.token, userId: data.user_id || data.id, username: u })
      setOpen(false)
      setErr('')
    } catch {
      setErr('Login failed. Check your username and password.')
    }
  }

  if (auth) {
    return (
      <div className="auth">
        Signed in as <strong>{auth.username}</strong>{' '}
        <button className="link" onClick={() => setAuth(null)}>Sign out</button>
      </div>
    )
  }
  return (
    <div className="auth">
      <input placeholder="Guest nickname" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
      <button className="link" onClick={() => setOpen(!open)}>{open ? 'Cancel' : 'Sign in instead'}</button>
      {open && (
        <form onSubmit={doLogin}>
          <input placeholder="Username" value={u} onChange={(e) => setU(e.target.value)} />
          <input type="password" placeholder="Password" value={p} onChange={(e) => setP(e.target.value)} />
          <button type="submit">Sign in</button>
          {err && <p className="msg bad">{err}</p>}
        </form>
      )}
    </div>
  )
}
