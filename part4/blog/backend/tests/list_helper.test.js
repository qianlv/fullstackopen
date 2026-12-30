const { test, describe } = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

const listWithOneBlog = [
  {
    _id: '5a422aa71b54a676234d17f8',
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
    likes: 5,
    __v: 0
  }
]

const biggerBlogs = [
  {
    _id: '5a422a851b54a676234d17f7',
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7,
    __v: 0
  },
  {
    _id: '5a422aa71b54a676234d17f8',
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
    likes: 5,
    __v: 0
  },
  {
    _id: '5a422b3a1b54a676234d17f9',
    title: 'Canonical string reduction',
    author: 'Edsger W. Dijkstra',
    url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
    likes: 12,
    __v: 0
  },
  {
    _id: '5a422b891b54a676234d17fa',
    title: 'First class tests',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.htmll',
    likes: 10,
    __v: 0
  },
  {
    _id: '5a422ba71b54a676234d17fb',
    title: 'TDD harms architecture',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2017/03/03/TDD-Harms-Architecture.html',
    likes: 0,
    __v: 0
  },
  {
    _id: '5a422bc61b54a676234d17fc',
    title: 'Type wars',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2016/05/01/TypeWars.html',
    likes: 2,
    __v: 0
  }
]

test('dummy returns one', () => {
  const blogs = []

  const result = listHelper.dummy(blogs)
  assert.strictEqual(result, 1)
})

describe('total likes', () => {
  test('when list has only one blog, equals the likes of that', () => {
    const result = listHelper.totalLikes(listWithOneBlog)
    assert.strictEqual(result, 5)
  })

  test('of empty list is zero', () => {
    const result = listHelper.totalLikes([])
    assert.strictEqual(result, 0)
  })

  test('of a bigger list is calculated right', () => {
    const result = listHelper.totalLikes(biggerBlogs)
    assert.strictEqual(result, 36)
  })
})

describe('favorite blog', () => {
  test('of empty list is null', () => {
    const result = listHelper.favoriteBlog([])
    assert.strictEqual(result, null)
  })

  test('when list has only one blog, equals that blog', () => {
    const result = listHelper.favoriteBlog(listWithOneBlog)
    assert.deepStrictEqual(result, listWithOneBlog[0])
  })

  test('of a bigger list is the blog with most likes', () => {
    const result = listHelper.favoriteBlog(biggerBlogs)
    assert.deepStrictEqual(result, biggerBlogs[2])
  })

  test('when several blogs tie for most likes, returns the first one', () => {
    const tiedBlogs = [
      { title: 'Low', author: 'a', url: 'u1', likes: 3 },
      { title: 'First top', author: 'b', url: 'u2', likes: 5 },
      { title: 'Second top', author: 'c', url: 'u3', likes: 5 }
    ]
    const result = listHelper.favoriteBlog(tiedBlogs)
    assert.deepStrictEqual(result, tiedBlogs[1])
  })
})

describe('most blogs', () => {
  test('of empty list is null', () => {
    const result = listHelper.mostBlogs([])
    assert.strictEqual(result, null)
  })

  test('when list has only one blog, returns its author with count 1', () => {
    const result = listHelper.mostBlogs(listWithOneBlog)
    assert.deepStrictEqual(result, { author: 'Edsger W. Dijkstra', blogs: 1 })
  })

  test('of a bigger list returns the author with most blogs', () => {
    const result = listHelper.mostBlogs(biggerBlogs)
    assert.deepStrictEqual(result, { author: 'Robert C. Martin', blogs: 3 })
  })

  test('when several authors tie, returns the first one encountered', () => {
    const tiedBlogs = [
      { title: 'A1', author: 'Author A', url: 'u1', likes: 1 },
      { title: 'B1', author: 'Author B', url: 'u2', likes: 1 },
      { title: 'A2', author: 'Author A', url: 'u3', likes: 1 },
      { title: 'B2', author: 'Author B', url: 'u4', likes: 1 }
    ]
    const result = listHelper.mostBlogs(tiedBlogs)
    assert.deepStrictEqual(result, { author: 'Author A', blogs: 2 })
  })
})

describe('most likes', () => {
  test('of empty list is null', () => {
    const result = listHelper.mostLikes([])
    assert.strictEqual(result, null)
  })

  test('when list has only one blog, returns its author with its likes', () => {
    const result = listHelper.mostLikes(listWithOneBlog)
    assert.deepStrictEqual(result, { author: 'Edsger W. Dijkstra', likes: 5 })
  })

  test('of a bigger list aggregates likes per author', () => {
    // Dijkstra: 5 + 12 = 17, Robert C. Martin: 10 + 0 + 2 = 12, Michael Chan: 7
    const result = listHelper.mostLikes(biggerBlogs)
    assert.deepStrictEqual(result, { author: 'Edsger W. Dijkstra', likes: 17 })
  })

  test('when several authors tie on total likes, returns the first one encountered', () => {
    const tiedBlogs = [
      { title: 'A1', author: 'Author A', url: 'u1', likes: 4 },
      { title: 'B1', author: 'Author B', url: 'u2', likes: 6 },
      { title: 'B2', author: 'Author B', url: 'u3', likes: 4 },
      { title: 'A2', author: 'Author A', url: 'u4', likes: 6 }
    ]
    const result = listHelper.mostLikes(tiedBlogs)
    assert.deepStrictEqual(result, { author: 'Author A', likes: 10 })
  })
})
