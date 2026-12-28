const Persons = ({ persons, searchName }) => {
  const showPersons = persons.filter((person) => person.name.trim().toLowerCase().includes(searchName.trim().toLowerCase()))
  return (
    showPersons
      .map((person) => <div key={person.name}>{person.name} {person.number}</div>)
  )
}

export default Persons
