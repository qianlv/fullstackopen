import { useEffect, useState } from 'react'
import Filter from './components/Filter'
import Persons from './components/Persons'
import PersonForm from './components/PersonForm'
import personService from './services/persons'
import Notification from './components/Notification'

const App = () => {
  const [persons, setPersons] = useState([])

  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [searchName, setSearchName] = useState('')
  const [notification, setNotification] = useState(null)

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
  const notify = (message, isError = false) => {
    setNotification({ message, isError })
    setTimeout(() => setNotification(null), 5000)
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
            setNewName('')
            setNewNumber('')
            notify(`Updated ${updatedPerson.name}`)
          })
          .catch(error => {
            if (error.response?.status === 404) {
              setPersons(prev => prev.filter(person => person.id !== foundPerson.id))
              notify(`Information of ${newName} has already been deleted from server`, true)
            } else {
              notify(`Updating ${newName} failed: ${ error.response?.data?.error ?? error.message }`, true)
            }
          })
      }
      return
    }
    personService.create(newPerson).then(returnPerson => {
      setPersons(prev => prev.concat(returnPerson))
      setNewName('')
      setNewNumber('')
      notify(`Added ${ returnPerson.name }`)
    }).catch(error => {
      notify(error.response?.data?.error ?? error.message, true)
    })
  }
  const handleDeletePerson = (id) => {
    const toDeletePerson = persons.find((person) => person.id === id)
    if (!window.confirm(`Delete ${ toDeletePerson.name }`)) {
      return
    }
    personService.deletePerson(id).then(() => {
      setPersons(prev => prev.filter((person) => person.id !== id))
    }).catch((error) => {
      if (error.response?.status === 404) {
        setPersons(prev => prev.filter((person) => person.id !== id))
        notify(`Information of ${ toDeletePerson.name } has already been deleted from server`, true)
      } else {
        notify(`Deleting ${ toDeletePerson.name } failed: ${ error.message }`, true)
      }
    })
  }

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification notification={notification} />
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
