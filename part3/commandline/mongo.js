const mongoose = require('mongoose')

const args = process.argv.slice(2)
if (args.length !== 1 && args.length !== 3) {
  console.log('usage: node mongo.js <password> [name number]')
  process.exit(1)
}

const [password, name, number] = args

const url = `mongodb+srv://qianlv7_db_user:${encodeURIComponent(password)}@cluster0.tz3xj1u.mongodb.net/phonebook?retryWrites=true&w=majority&appName=Cluster0`

mongoose.connect(url, { family: 4 }).catch(error => {
  console.error('error:', error.message)
  process.exit(1)
})

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
})

const Person = mongoose.model('Person', personSchema)

if (args.length === 1) {
  Person
    .find({})
    .then(persons => {
      console.log('phonebook:')
      for (const person of persons) {
        console.log(`${person.name} ${person.number}`)
      }
      mongoose.connection.close()
    })
    .catch(error => {
      console.error('error:', error.message)
      process.exit(1)
    })
} else {
  const person = new Person({ name, number })

  person
    .save()
    .then(result => {
      console.log(`added ${result.name} number ${result.number} to phonebook`)
      mongoose.connection.close()
    })
    .catch(error => {
      console.error('error:', error.message)
      process.exit(1)
    })
}
