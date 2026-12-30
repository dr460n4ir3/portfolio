import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Auth = {
  signedIn: boolean
  setSignedIn: (value: boolean) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me').then((res) => setSignedIn(res.ok))
  }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setSignedIn(false)
  }

  return <AuthContext.Provider value={{ signedIn, setSignedIn, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be inside AuthProvider')
  return auth
}