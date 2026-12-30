import {useEffect, useState, type FormEvent} from 'react'

type Upload  = {
  id: number
  client_name: string
  upload_title: string
  upload_description: string
  status: string
  upload_date: string
}

export default function UploadsTable() {
  const [uploads, setUploads] = useState<Upload[]>([])
  const [error, setError] = useState('')

  async function load() {
    const res = await fetch('/api/uploads')
    if (res.ok) setUploads(await res.json())
  }

  useEffect(() => { load() }, [])

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const res = await fetch('/api/uploads', { method: 'POST', body: new FormData(form) })
    if (!res.ok) return setError('Upload failed. Use a PDF, TXT or MD under 5 MB.')
    setError('')
    form.reset()
    await load()
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold">Uploads</h2>
      {error && <p className="text-red-500">{error}</p>}
      <form onSubmit={add} className="flex flex-wrap gap-2 my-4">
        <input name="client_name" placeholder="Your name" required className="border p-1" />
        <input name="upload_description" placeholder="Description" required className="border p-1" />
        <input name="file" type="file" accept=".pdf,.txt,.md" required />
        <button className="bg-orange-500 text-white px-3">Upload</button>
      </form>
      <ul>
        {uploads.map((u) => (
          <li key={u.id}>{u.upload_title}: {u.upload_description} ({u.status})</li>
        ))}
      </ul>
    </div>
  )
}