const express = require('express')
const morgan = require('morgan')
const app = express()

let persons = [
  {
    "id": "1",
    "name": "Arto Hellas",
    "number": "040-123456"
  },
  {
    "id": "2",
    "name": "Ada Lovelace",
    "number": "39-44-5323523"
  },
  {
    "id": "3",
    "name": "Dan Abramov",
    "number": "12-43-234345"
  },
  {
    "id": "4",
    "name": "Mary Poppendieck",
    "number": "39-23-6423122"
  }
]

app.use(express.static('dist'))
app.use(express.json())

morgan.token('request-json', (req) =>
  req.method === 'POST' && req.body ? JSON.stringify(req.body) : undefined
)
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :request-json'))

app.get('/api/persons', (request, response) => {
  response.json(persons)
})

app.post('/api/persons', (request, response) => {
  const { name, number } = request.body ?? {}
  if (!name) return response.status(400).json({ error: 'name is missing' })
  if (!number) return response.status(400).json({ error: 'number is missing' })
  if (persons.some(p => p.name === name)) return response.status(400).json({ error: 'name must be unique' })

  const newPerson = {
    name,
    number,
    id: String(Math.floor(Math.random() * 1000000))
  }
  persons.push(newPerson)
  response.json(newPerson)
})

app.get('/info', (request, response) => {
  response.send(`<p>Phonebook has info for ${persons.length} people</p><p>${new Date()}</p>`)
})

app.get('/api/persons/:id', (request, response) => {
  const id = request.params.id
  const person = persons.find(person => person.id === id)
  if (!person) {
    response.status(404).end()
  } else {
    response.json(person)
  }
})

app.delete('/api/persons/:id', (request, response) => {
  const id = request.params.id
  persons = persons.filter(person => person.id !== id)
  response.status(204).end()
})

app.put('/api/persons/:id', (request, response) => {
  const id = request.params.id
  const { name, number } = request.body ?? {}
  if (!name) return response.status(400).json({ error: 'name is missing' })
  if (!number) return response.status(400).json({ error: 'number is missing' })

  const person = persons.find(person => person.id === id)
  if (!person) {
    response.status(404).end()
  } else {
    const newPerson = {
      name,
      number,
      id
    }
    persons = persons.map(person => person.id === id ? newPerson : person)
    response.json(newPerson)
  }
})



const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
