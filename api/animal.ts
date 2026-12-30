export type Animal = {
  name: string;
  species: string;
  age: number;
  sound: string;
  legs?: number;
  color: string[];
};

export const animals: Animal[] = [
  {
    name: 'Kobe',
    species: 'Dog',
    age: 4,
    sound: 'Woof!',
    legs: 4,
    color: ['black', 'brown']
  },
  {
    name: 'Nyx',
    species: 'Dog',
    age: 3,
    sound: 'Woof!',
    legs: 4,
    color: ['black']
  },
  {
    name: 'Whiskers',
    species: 'Cat',
    age: 2,
    sound: 'Meow!',
    legs: 4,
    color: ['white']
  }
];

// Finds an animal by name or species, ignoring case (e.g. "kobe" or "dog").
export const findAnimal = (query: string): Animal | undefined => {
  const q = query.toLowerCase();
  return animals.find(
    (a) => a.name.toLowerCase() === q || a.species.toLowerCase() === q
  );
};
