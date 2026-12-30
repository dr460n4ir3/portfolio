import { useState, type FormEvent } from 'react'

const input = 'border p-2 w-full'

export default function HireForm() {
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSending(true)
    try {
      const res = await fetch('/api/hire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      })
      if (res.ok) return setSent(true)
      const body = await res.json().catch(() => null)
      setError(body?.error ?? 'Could not send your request. Please try again.')
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setSending(false)
    }
  }

  if (sent) return <p className="mt-4 font-bold">Thank you. Your request has been sent.</p>

  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
      <input name="client_name" placeholder="Your name *" required className={input} />
      <input name="client_email" type="email" placeholder="Email *" required className={input} />
      <input name="company_name" placeholder="Company" className={input} />
      <input name="client_phone" type="tel" placeholder="Phone" className={input} />
      <input name="client_website" placeholder="Website" className={input} />
      <textarea name="project_description" placeholder="Describe your project *" required rows={6}
        maxLength={5000} className={input} />
      <input name="timeline" placeholder="When do you need it?" className={input} />
      <input name="price_requested" type="number" min="0" step="0.01" placeholder="Budget (USD)" className={input} />

      {/* Hidden from people; catches bots */}
      <input name="fax" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <p className="text-sm">
        Your IP address is recorded with this request.
      </p>
      {error && <p className="text-red-500">{error}</p>}
      <button disabled={sending} className="bg-brand text-black font-bold p-2 disabled:opacity-50">
        {sending ? 'Checking and sending...' : 'Send request'}
      </button>
    </form>
  )
}
