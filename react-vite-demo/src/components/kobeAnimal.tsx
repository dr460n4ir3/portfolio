import { useEffect, useState } from 'react'

type Animal = {
  name: string
  species: string
  age: number
  sound: string
  legs?: number
  color: string[]
}

function AnimalDetail() {
  const [animal, setAnimal] = useState<Animal | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/animals/kobe')
      .then((res) => {
        if (!res.ok) throw new Error(`Server returned ${res.status}`)
        return res.json()
      })
      .then((data: Animal) => setAnimal(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Loading...</p>
  if (error) return <p className="text-red-500">Error: {error}</p>
  if (!animal) return null

  return (
    <div>
      <h2>{animal.name}</h2>
      <p>{animal.species}, age {animal.age}</p>
      <p>Says: {animal.sound}</p>
      <p>Colors: {animal.color.join(', ')}</p>
    </div>
  )
}

export default AnimalDetail