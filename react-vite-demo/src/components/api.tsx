import { useState, useEffect } from 'react'

type Animal = {
  name: string
  species: string
  age: number
  sound: string
  legs?: number
  color: string[]
}

function Api() {
  const [animals, setAnimals] = useState<Animal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/animals')
      .then((res) => {
        if (!res.ok) throw new Error(`Server returned ${res.status}`)
        return res.json()
      })
      .then((data: Animal[]) => setAnimals(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Loading...</p>
  if (error) return <p className="text-red-500">Error: {error}</p>

  return (
    <ul>
      {animals.map((a) => (
        <li key={a.name}>
          {a.name} the {a.species} says {a.sound}
        </li>
      ))}
    </ul>
  )
}

export default Api;