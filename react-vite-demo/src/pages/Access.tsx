import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../components/AuthContext'

// Where an invitation link lands: swaps the token for a sign-in cookie
export default function Access() {
  const { refresh } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return // React runs effects twice while developing
    started.current = true

    async function open() {
      const res = await fetch('/api/auth/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: window.location.hash.slice(1) }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        return setError(body?.error ?? 'Could not open this link')
      }
      const user = await refresh()
      navigate(user?.role === 'member' ? '/members' : '/uploads', { replace: true })
    }
    open()
  }, [navigate, refresh])

  return <p className="p-4">{error || 'Signing you in...'}</p>
}
