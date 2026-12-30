import { Link } from 'react-router'
import logo from '../assets/logo.webp'

const projects = [
  { name: 'CullRix', text: 'A governed AI runtime written in Rust, with policy checks and an audit ledger.' },
  { name: 'Utopia', text: 'In development: a Rust game engine built around reusable game mechanics.' },
  { name: 'REST API client', text: 'A Postman replacement my team uses in production.' },
  { name: 'This site', text: 'React, Express, TypeScript and PostgreSQL on AWS EC2.' },
]

export default function Home() {
  return (
    <div className="p-4 max-w-3xl mx-auto">
      <img src={logo} alt="Dr460n4ir3, Dragonfire Labs" className="w-80 max-w-full mx-auto" />
      <br />
      <h1 className="text-4xl font-bold">Stephen McNeilly</h1>
      <p className="text-brand font-bold text-xl">AI Solutions and Integrations Engineer</p>
      <p className="mt-4">
        I build internal tools, API integrations and governed AI systems, and I work directly with
        the people who use them.
      </p>

      <div className="mt-6 flex gap-3">
        <Link to="/hire" className="btn bg-brand text-black font-bold px-4 py-2 rounded">Hire me</Link>
        <Link to="/about" className="btn border px-4 py-2 rounded">About me</Link>
      </div>

      <br />

      <h2 className="text-2xl font-bold mt-8">Projects</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {projects.map((project) => (
          <div key={project.name} className="border border-line rounded bg-panel p-4">
            <h3 className="font-bold">{project.name}</h3>
            <p>{project.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
