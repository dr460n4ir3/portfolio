import { useState, type FormEvent, type ReactNode } from 'react'
import { useAuth, type User } from './AuthContext'

type Props = { children: ReactNode; roles?: User['role'][] }

// Shows its children only to someone who is signed in with a suitable role.
// The server enforces the same rules; this just decides what to draw.
export default function SignIn({ children, roles }: Props) {
  const { user, refresh } = useAuth()
  const [error, setError] = useState('')

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    })
    setError(res.ok ? '' : 'Sign-in failed')
    await refresh()
  }

  if (!user) {
    return (
      <div className="p-4">
        <p className="mb-2">Invited? Open the link you were sent. The password box is for the site owner.</p>
        <form onSubmit={login} className="flex gap-2">
          <input name="password" type="password" placeholder="Password" required className="border p-1" />
          <button className="bg-brand text-black font-bold px-3">Sign in</button>
          {error && <p className="text-red-500">{error}</p>}
        </form>
      </div>
    )
  }

  if (roles && !roles.includes(user.role)) return <p className="p-4">Your link does not include this page.</p>

  return <>{children}</>
}
