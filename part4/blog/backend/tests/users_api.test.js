const assert = require('node:assert')
const { test, after, describe, beforeEach } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const Blog = require('../models/blog')

const api = supertest(app)

const usersInDb = async () => {
  const users = await User.find({})
  return users.map(user => user.toJSON())
}

describe('creation of a new user', () => {
  beforeEach(async () => {
    await User.deleteMany({})
  })

  test('succeeds with valid data', async () => {
    const newUser = {
      username: 'alice',
      name: 'Alice',
      password: 'secret',
    }

    const response = await api
      .post('/api/users')
      .send(newUser)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.username, 'alice')
    assert.strictEqual(response.body.name, 'Alice')
    assert(!('passwordHash' in response.body))

    const usersAtEnd = await usersInDb()
    assert.strictEqual(usersAtEnd.length, 1)
    assert.strictEqual(usersAtEnd[0].username, 'alice')
  })

  test('stores the password hashed, not in plain text', async () => {
    await api
      .post('/api/users')
      .send({ username: 'bob', name: 'Bob', password: 'secret' })
      .expect(201)

    const userInDb = await User.findOne({ username: 'bob' })
    assert(userInDb.passwordHash)
    assert.notStrictEqual(userInDb.passwordHash, 'secret')
  })

  test('succeeds when username and password are exactly 3 characters long', async () => {
    await api
      .post('/api/users')
      .send({ username: 'abc', name: 'Abc', password: 'xyz' })
      .expect(201)

    const usersAtEnd = await usersInDb()
    assert.strictEqual(usersAtEnd.length, 1)
  })

  test('fails with 400 when username is missing', async () => {
    const response = await api
      .post('/api/users')
      .send({ name: 'No Username', password: 'secret' })
      .expect(400)

    assert(response.body.error)

    const usersAtEnd = await usersInDb()
    assert.strictEqual(usersAtEnd.length, 0)
  })

  test('fails with 400 when username is shorter than 3 characters', async () => {
    const response = await api
      .post('/api/users')
      .send({ username: 'ab', name: 'Short Username', password: 'secret' })
      .expect(400)

    assert(response.body.error)

    const usersAtEnd = await usersInDb()
    assert.strictEqual(usersAtEnd.length, 0)
  })

  test('fails with 400 when password is missing', async () => {
    const response = await api
      .post('/api/users')
      .send({ username: 'carol', name: 'Carol' })
      .expect(400)

    assert(response.body.error)

    const usersAtEnd = await usersInDb()
    assert.strictEqual(usersAtEnd.length, 0)
  })

  test('fails with 400 when password is shorter than 3 characters', async () => {
    const response = await api
      .post('/api/users')
      .send({ username: 'dave', name: 'Dave', password: 'ab' })
      .expect(400)

    assert(response.body.error)

    const usersAtEnd = await usersInDb()
    assert.strictEqual(usersAtEnd.length, 0)
  })

  test('fails with 400 when username already exists', async () => {
    await api
      .post('/api/users')
      .send({ username: 'erin', name: 'Erin', password: 'secret' })
      .expect(201)

    const response = await api
      .post('/api/users')
      .send({ username: 'erin', name: 'Erin Again', password: 'another' })
      .expect(400)

    assert(response.body.error)

    const usersAtEnd = await usersInDb()
    assert.strictEqual(usersAtEnd.length, 1)
  })
})

describe('login', () => {
  beforeEach(async () => {
    await User.deleteMany({})

    await api
      .post('/api/users')
      .send({ username: 'alice', name: 'Alice', password: 'secret' })
      .expect(201)
  })

  test('succeeds with correct username and password and returns a token', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: 'alice', password: 'secret' })
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert(response.body.token)
    assert.strictEqual(response.body.username, 'alice')
    assert.strictEqual(response.body.name, 'Alice')
    assert(!('passwordHash' in response.body))
  })

  test('fails with 401 when password is wrong', async () => {
    const response = await api
      .post('/api/login')
      .send({ username: 'alice', password: 'wrong' })
      .expect(401)

    assert(response.body.error)
    assert.strictEqual(response.body.token, undefined)
  })

  test('fails with 401 when username does not exist', async () => {
    await api
      .post('/api/login')
      .send({ username: 'nobody', password: 'secret' })
      .expect(401)
  })
})

describe('user-blog relationship', () => {
  const createUserAndBlog = async () => {
    await api
      .post('/api/users')
      .send({ username: 'alice', name: 'Alice', password: 'secret' })
      .expect(201)

    const loginResponse = await api
      .post('/api/login')
      .send({ username: 'alice', password: 'secret' })
      .expect(200)

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${loginResponse.body.token}`)
      .send({
        title: 'Alice blog',
        author: 'Alice',
        url: 'https://example.com/alice',
      })
      .expect(201)
  }

  beforeEach(async () => {
    await User.deleteMany({})
    await Blog.deleteMany({})
  })

  test('a created blog is populated with its creator in /api/blogs', async () => {
    await createUserAndBlog()

    const response = await api.get('/api/blogs').expect(200)
    const blog = response.body.find(b => b.title === 'Alice blog')

    assert(blog.user, 'blog should have a populated user')
    assert.strictEqual(blog.user.username, 'alice')
    assert.strictEqual(blog.user.name, 'Alice')
    assert(!('passwordHash' in blog.user))
  })

  test('a user in /api/users lists the blogs created by them', async () => {
    await createUserAndBlog()

    const response = await api.get('/api/users').expect(200)
    const alice = response.body.find(u => u.username === 'alice')

    assert(Array.isArray(alice.blogs), 'user should have a blogs array')
    assert.strictEqual(alice.blogs.length, 1)
    assert.strictEqual(alice.blogs[0].title, 'Alice blog')
    assert.strictEqual(alice.blogs[0].url, 'https://example.com/alice')
  })
})

after(async () => {
  await mongoose.connection.close()
})
