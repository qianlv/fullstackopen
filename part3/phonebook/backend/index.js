require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const Person = require('./models/person')
const app = express()

app.use(express.static('dist'))
app.use(express.json())

morgan.token('request-json', (req) =>
  req.method === 'POST' && req.body ? JSON.stringify(req.body) : undefined
)
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :request-json'))

app.get('/api/persons', (_request, response, next) => {
  Person.find({}).then((persons) => {
    response.json(persons)
  }).catch(error => next(error))
})

app.post('/api/persons', (request, response, next) => {
  const { name, number } = request.body ?? {}
  if (!name) return response.status(400).json({ error: 'name is missing' })
  if (!number) return response.status(400).json({ error: 'number is missing' })
  // if (persons.some(p => p.name === name)) return response.status(400).json({ error: 'name must be unique' })

  const newPerson = new Person({
    name,
    number,
  })
  newPerson.save().then(savePerson => {
    response.json(savePerson)
  }).catch(error => next(error))
})

app.get('/info', (_request, response, next) => {
  Person.find({}).then((persons) => {
    response.send(`<p>Phonebook has info for ${persons.length} people</p><p>${new Date()}</p>`)
  }).catch(error => next(error))
})

app.get('/api/persons/:id', (request, response, next) => {
  const id = request.params.id
  Person.findById(id).then(person => {
    if (!person) {
      response.status(404).end()
    } else {
      response.json(person)
    }
  })
    .catch(error => next(error))
})

app.delete('/api/persons/:id', (request, response, next) => {
  const id = request.params.id
  Person.findByIdAndDelete(id).then(result => {
    response.status(204).end()
  })
    .catch(error => next(error))
})

app.put('/api/persons/:id', (request, response, next) => {
  const id = request.params.id
  const { name, number } = request.body ?? {}
  if (!name) return response.status(400).json({ error: 'name is missing' })
  if (!number) return response.status(400).json({ error: 'number is missing' })

  Person.findById(id).then(person => {
    if (!person) {
      response.status(404).end()
    } else {
      person.name = name
      person.number = number
      return person.save().then((updatedPerson) => {
        response.json(updatedPerson)
      })
    }
  })
    .catch(error => next(error))
})



const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } else if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }

  next(error)
}

// handler of requests with unknown endpoint
app.use(unknownEndpoint)
app.use(errorHandler)


const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
