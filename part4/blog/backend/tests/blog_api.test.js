const assert = require('node:assert')
const { test, after, describe, beforeEach } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const helper = require('./test_helper')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

const initialUser = {
  username: 'root',
  name: 'Superuser',
  password: 'sekret',
}

describe('when there is initially some blogs saved', () => {
  let token

  const postBlog = blog =>
    api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(blog)

  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})

    await api.post('/api/users').send(initialUser).expect(201)

    const loginResponse = await api
      .post('/api/login')
      .send({
        username: initialUser.username,
        password: initialUser.password,
      })
      .expect(200)

    token = loginResponse.body.token

    await Blog.insertMany(helper.initialBlogs)
  })

  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const res = await api.get('/api/blogs')
    assert.strictEqual(res.body.length, helper.initialBlogs.length)
  })

  test('the unique identifier property of the blog posts is named id', async () => {
    const res = await api.get('/api/blogs')
    for (const blog of res.body) {
      assert('id' in blog)
    }
  })

  describe('addition of a new blog', () => {
    test('succeeds with valid data', async () => {
      const blog = {
        title: 'React patterns 2',
        author: 'Michael Chan 2',
        url: 'https://reactpatterns.com/',
        likes: 10,
      }

      await postBlog(blog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)
      const titles = blogsAtEnd.map(blog => blog.title)
      assert(titles.includes('React patterns 2'))
    })

    test('the created blog is linked to a user and creator is populated', async () => {
      const blog = {
        title: 'A blog with a creator',
        author: 'Some Author',
        url: 'https://example.com/',
      }

      await postBlog(blog).expect(201)

      const response = await api.get('/api/blogs').expect(200)
      const createdBlog = response.body.find(b => b.title === 'A blog with a creator')

      assert(createdBlog.user, 'created blog should have a user')
      assert.strictEqual(createdBlog.user.username, initialUser.username)
      assert.strictEqual(createdBlog.user.name, initialUser.name)
      assert(!('passwordHash' in createdBlog.user))
    })

    test('succeeds with default likes of 0 when likes is omitted', async () => {
      const blog = {
        title: 'Blog without likes',
        author: 'Some Author',
        url: 'https://example.com/',
      }

      const response = await postBlog(blog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

      assert.strictEqual(response.body.likes, 0)
    })

    test('fails with 400 when url is missing', async () => {
      const blog = {
        title: 'Blog without url',
        author: 'Some Author',
        likes: 1,
      }

      await postBlog(blog).expect(400)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

    test('fails with 400 when title is missing', async () => {
      const blog = {
        author: 'Some Author',
        url: 'https://example.com/',
        likes: 1,
      }

      await postBlog(blog).expect(400)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

    test('fails with 400 when url is not a valid http(s) URL', async () => {
      const invalidUrls = [
        'not-a-url',
        '/relative/path',
        'ftp://example.com/',
        'javascript:alert(1)',
      ]

      for (const url of invalidUrls) {
        const blog = {
          title: 'Blog with invalid url',
          author: 'Some Author',
          url,
        }

        await postBlog(blog).expect(400)
      }

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

    test('fails with 401 when no token is provided', async () => {
      const blog = {
        title: 'Blog without token',
        author: 'Some Author',
        url: 'https://example.com/',
      }

      await api
        .post('/api/blogs')
        .send(blog)
        .expect(401)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

    test('fails with 401 when token is invalid', async () => {
      const blog = {
        title: 'Blog with invalid token',
        author: 'Some Author',
        url: 'https://example.com/',
      }

      await api
        .post('/api/blogs')
        .set('Authorization', 'Bearer this-is-not-a-valid-token')
        .send(blog)
        .expect(401)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })
  })

  describe('deletion of a blog', () => {
    let otherToken
    let blogToDelete

    beforeEach(async () => {
      await api
        .post('/api/users')
        .send({ username: 'other', name: 'Other User', password: 'secret' })
        .expect(201)

      const loginResponse = await api
        .post('/api/login')
        .send({ username: 'other', password: 'secret' })
        .expect(200)

      otherToken = loginResponse.body.token

      const response = await postBlog({
        title: 'Blog to delete',
        author: 'Superuser',
        url: 'https://example.com/delete-me',
      }).expect(201)

      blogToDelete = response.body
    })

    test('succeeds with status code 204 when the creator deletes it', async () => {
      await api
        .delete(`/api/blogs/${blogToDelete.id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(204)

      const blogsAtEnd = await helper.blogsInDb()

      assert(!blogsAtEnd.some(blog => blog.id === blogToDelete.id))
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

    test('fails with status code 403 when a non-creator tries to delete it', async () => {
      await api
        .delete(`/api/blogs/${blogToDelete.id}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(403)

      const blogsAtEnd = await helper.blogsInDb()

      assert(blogsAtEnd.some(blog => blog.id === blogToDelete.id))
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)
    })

    test('fails with status code 401 when no token is provided', async () => {
      await api.delete(`/api/blogs/${blogToDelete.id}`).expect(401)

      const blogsAtEnd = await helper.blogsInDb()

      assert(blogsAtEnd.some(blog => blog.id === blogToDelete.id))
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)
    })

    test('fails with status code 401 when token is invalid', async () => {
      await api
        .delete(`/api/blogs/${blogToDelete.id}`)
        .set('Authorization', 'Bearer this-is-not-a-valid-token')
        .expect(401)

      const blogsAtEnd = await helper.blogsInDb()

      assert(blogsAtEnd.some(blog => blog.id === blogToDelete.id))
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)
    })
  })

  describe('update of a blog', () => {
    test('succeeds with status code 200 and updates likes', async () => {
      const blogsAtStart = await helper.blogsInDb()
      const blogToUpdate = blogsAtStart[0]

      const updatedFields = {
        ...blogToUpdate,
        likes: blogToUpdate.likes + 1,
      }
      delete updatedFields.id

      const response = await api
        .put(`/api/blogs/${blogToUpdate.id}`)
        .send(updatedFields)
        .expect(200)
        .expect('Content-Type', /application\/json/)

      assert.strictEqual(response.body.likes, blogToUpdate.likes + 1)

      const blogsAtEnd = await helper.blogsInDb()
      const updatedBlog = blogsAtEnd.find(blog => blog.id === blogToUpdate.id)

      assert.strictEqual(updatedBlog.likes, blogToUpdate.likes + 1)
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

    test('fails with status code 400 if id is malformed', async () => {
      const blogsAtStart = await helper.blogsInDb()
      const blogToUpdate = blogsAtStart[0]

      const updatedFields = {
        ...blogToUpdate,
        likes: blogToUpdate.likes + 1,
      }
      delete updatedFields.id

      await api
        .put('/api/blogs/not-a-valid-id')
        .send(updatedFields)
        .expect(400)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

    test('fails with status code 404 if blog does not exist', async () => {
      const blogsAtStart = await helper.blogsInDb()
      const blogToUpdate = blogsAtStart[0]

      const updatedFields = {
        ...blogToUpdate,
        likes: blogToUpdate.likes + 1,
      }
      delete updatedFields.id

      const nonexistentId = new mongoose.Types.ObjectId().toString()

      await api
        .put(`/api/blogs/${nonexistentId}`)
        .send(updatedFields)
        .expect(404)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })
  })
})

after(async () => {
  await mongoose.connection.close()
})
