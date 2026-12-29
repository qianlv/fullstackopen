import { useEffect, useState } from 'react'
import Filter from './components/Filter'
import Persons from './components/Persons'
import PersonForm from './components/PersonForm'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])

  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [searchName, setSearchName] = useState('')

  useEffect(() => {
    personService
      .getAll()
      .then((initialPersons) => {
        setPersons(initialPersons)
      })
  }, [])

  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }
  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }
  const handleSearchNameChange = (event) => {
    setSearchName(event.target.value)
  }
  const addPerson = (event) => {
    event.preventDefault()
    const newPerson = {
      name: newName,
      number: newNumber,
    }
    const foundPerson = persons.find(person => person.name === newName)
    if (foundPerson !== undefined) {
      if (window.confirm(`${newName} is already added to phonebook, replace the old number with a new one?`)) {
        personService
          .update(foundPerson.id, newPerson)
          .then(updatedPerson => {
            setPersons(prev => prev.map(person => person.id === updatedPerson.id ? updatedPerson : person))
          })
          .catch(error => {
            if (error.response?.status === 404) {
              alert(`the person '${newName}' was already deleted from server`)
              setPersons(prev => prev.filter(person => person.id !== foundPerson.id))
            } else {
              alert(`updating '${newName}' failed: ${error.message}`)
            }
          })
      }
      return
    }
    personService.create(newPerson).then(returnPerson => {
      setPersons(prev => prev.concat(returnPerson))
      setNewName('')
      setNewNumber('')
    })
  }
  const handleDeletePerson = (id) => {
    const toDeletePerson = persons.find((person) => person.id === id)
    if (!window.confirm(`Delete ${toDeletePerson.name}`)) {
      return
    }
    personService.deletePerson(id).then(() => {
      setPersons(prev => prev.filter((person) => person.id !== id))
    })
  }

  return (
    <div>
      <h2>Phonebook</h2>
      <Filter searchName={searchName} handleSearchNameChange={handleSearchNameChange} />
      <h2>add a new</h2>
      <PersonForm
        addPerson={addPerson}
        newName={newName}
        handleNameChange={handleNameChange}
        newNumber={newNumber}
        handleNumberChange={handleNumberChange}
      />
      <h2>Numbers</h2>
      <Persons persons={persons} searchName={searchName} handleDelete={handleDeletePerson} />
    </div>
  )
}

export default App
