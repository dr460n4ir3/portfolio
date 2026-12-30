import { useEffect, useState, type FormEvent } from 'react'

type AccessLink = {
  id: number
  name: string
  email: string
  role: string
  expires_at: string
  revoked: boolean
}

export default function AccessLinks() {
  const [links, setLinks] = useState<AccessLink[]>([])
  const [newUrl, setNewUrl] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const res = await fetch('/api/auth/links')
    if (res.ok) setLinks(await res.json())
  }

  useEffect(() => { load() }, [])

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const res = await fetch('/api/auth/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    })
    const body = await res.json().catch(() => null)
    if (!res.ok) return setError(body?.error ?? 'Could not create the link')
    setError('')
    // The token goes after # so it never appears in web server logs
    setNewUrl(`${window.location.origin}/access#${body.token}`)
    form.reset()
    await load()
  }

  async function cancel(id: number) {
    await fetch(`/api/auth/links/${id}`, { method: 'DELETE' })
    await load()
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold">Access links</h2>
      <form onSubmit={create} className="flex flex-wrap gap-2 my-4">
        <input name="name" placeholder="Name" required className="border p-1" />
        <input name="email" type="email" placeholder="Email" required className="border p-1" />
        <select name="role" className="border p-1">
          <option value="client">Client (uploads)</option>
          <option value="member">Interviewer (members and uploads)</option>
        </select>
        <input name="days" type="number" min="1" max="90" defaultValue="7" required
          aria-label="Days until it expires" className="border p-1 w-20" />
        <button className="bg-brand text-black font-bold px-3">Create link</button>
      </form>

      {error && <p className="text-red-500">{error}</p>}
      {newUrl && (
        <div className="border p-2 mb-4">
          <p className="font-bold">Copy this now. It is only shown once.</p>
          <p className="break-all">{newUrl}</p>
          <button onClick={() => navigator.clipboard.writeText(newUrl)} className="underline">Copy</button>
        </div>
      )}

      <ul>
        {links.map((link) => {
          const ended = link.revoked || new Date(link.expires_at) < new Date()
          return (
            <li key={link.id} className="border-t py-2 flex gap-3">
              <span>
                {link.name} ({link.email}), {link.role},{' '}
                {link.revoked ? 'cancelled' : `${ended ? 'expired' : 'expires'} ${new Date(link.expires_at).toLocaleDateString()}`}
              </span>
              {!ended && <button onClick={() => cancel(link.id)} className="text-red-500">Cancel</button>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
