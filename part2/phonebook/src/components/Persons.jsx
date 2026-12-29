const PersonLine = ({ person, handleDelete }) => {
  return (
    <div>
      {person.name} {person.number} <button onClick={() => handleDelete(person.id)}>delete</button>
    </div>
  )
}
const Persons = ({ persons, searchName, handleDelete }) => {
  const showPersons = persons.filter((person) => person.name.trim().toLowerCase().includes(searchName.trim().toLowerCase()))
  return (
    showPersons
      .map((person) => {
        return <PersonLine key={person.id} person={person} handleDelete={handleDelete} />
      })
  )
}

export default Persons
