import { useEffect, useState, type FormEvent, type ReactNode } from 'react'

// Shows its children only to someone who is signed in
export default function SignIn({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/auth/me').then((res) => setSignedIn(res.ok))
  }, [])

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    })
    setSignedIn(res.ok)
    setError(res.ok ? '' : 'Sign-in failed')
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setSignedIn(false)
  }

  if (!signedIn) {
    return (
      <form onSubmit={login} className="flex gap-2 p-4">
        <input name="password" type="password" placeholder="Password" required className="border p-1" />
        <button className="bg-orange-500 text-white px-3">Sign in</button>
        {error && <p className="text-red-500">{error}</p>}
      </form>
    )
  }

  return (
    <>
      <button onClick={logout} className="m-4 underline">Sign out</button>
      {children}
    </>
  )
}