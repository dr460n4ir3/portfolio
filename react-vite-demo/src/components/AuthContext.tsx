import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type User = { name: string; role: 'admin' | 'member' | 'client' }

type Auth = {
  user: User | null
  refresh: () => Promise<User | null> // ask the server who is signed in
  logout: () => Promise<void>
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  async function refresh() {
    const res = await fetch('/api/auth/me')
    const next: User | null = res.ok ? await res.json() : null
    setUser(next)
    return next
  }

  useEffect(() => { refresh() }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, refresh, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be inside AuthProvider')
  return auth
}
