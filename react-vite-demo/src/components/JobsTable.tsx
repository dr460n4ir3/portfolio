import { useEffect, useState, type FormEvent } from 'react'

type Job = {
  id: number
  client_name: string
  client_email: string
  project_description: string
  status: string
}

const statuses = ['pending', 'work-in-progress', 'completed-paid', 'canceled-not-paid']

export default function JobsTable() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState('')

  async function load() {
    const res = await fetch('/api/jobs')
    if (!res.ok) return setError('Could not load jobs')
    setJobs(await res.json())
  }

  useEffect(() => { load() }, [])

  // Send a change, then reload the table
  async function send(url: string, method: string, body?: object) {
    setError('')
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
    if (!res.ok) setError('That change failed')
    await load()
  }

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    await send('/api/jobs', 'POST', Object.fromEntries(new FormData(form)))
    form.reset()
  }

  return (
    <div className="p-4">
      {error && <p className="text-red-500">{error}</p>}

      <form onSubmit={add} className="flex flex-wrap gap-2 mb-4">
        <input name="client_name" placeholder="Name" required className="border p-1" />
        <input name="client_email" type="email" placeholder="Email" required className="border p-1" />
        <input name="project_description" placeholder="Project" required className="border p-1" />
        <button className="bg-brand text-black font-bold px-3">Add</button>
      </form>

      <table className="w-full text-left">
        <thead>
          <tr><th>Name</th><th>Email</th><th>Project</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className="border-t">
              <td>{job.client_name}</td>
              <td>{job.client_email}</td>
              <td>{job.project_description}</td>
              <td>
                <select value={job.status}
                  onChange={(e) => send(`/api/jobs/${job.id}`, 'PATCH', { status: e.target.value })}>
                  {statuses.map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
              <td>
                <button onClick={() => send(`/api/jobs/${job.id}`, 'DELETE')} className="text-red-500">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}